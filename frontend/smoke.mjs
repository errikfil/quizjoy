import assert from "node:assert/strict";
import { HubConnectionBuilder, LogLevel } from "@microsoft/signalr";
const base = process.env.QUIZ_API || "http://localhost:5080";
async function request(path, method = "GET", body, token) {
  const response = await fetch(base + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { "X-Quiz-Token": token } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return {
    status: response.status,
    data: response.status === 204 ? null : await response.json(),
  };
}
const clients = [];
function client() {
  const c = new HubConnectionBuilder()
    .withUrl(base + "/hubs/quiz")
    .configureLogging(LogLevel.Error)
    .build();
  clients.push(c);
  let latest;
  c.on("State", (s) => {
    latest = s;
  });
  return { c, state: () => latest };
}
async function waitFor(fn, label) {
  const end = Date.now() + 9000;
  while (!fn()) {
    if (Date.now() > end) throw Error(`Timeout: ${label}`);
    await new Promise((r) => setTimeout(r, 30));
  }
}
let saved;
try {
  assert.equal((await request("/api/health")).data.database, true);
  assert.ok((await request("/api/quizzes")).data.length >= 3);
  const invalid = await request("/api/quizzes", "POST", {
    title: "",
    description: "",
    category: "Test",
    theme: "purple",
    questions: [],
  });
  assert.equal(invalid.status, 400);
  const input = {
    title: "Integration quiz",
    description: "Temporary automated test",
    category: "Test",
    theme: "purple",
    questions: [
      {
        text: "Round one",
        options: ["A", "B", "C", "D"],
        correctOption: 1,
        timeLimit: 30,
      },
      {
        text: "Round two",
        options: ["A", "B", "C", "D"],
        correctOption: 2,
        timeLimit: 30,
      },
      {
        text: "Timed round",
        options: ["A", "B", "C", "D"],
        correctOption: 0,
        timeLimit: 5,
      },
    ],
  };
  const created = await request("/api/quizzes", "POST", input);
  assert.equal(created.status, 201);
  saved = created.data;
  assert.equal(
    (await request(`/api/quizzes/${saved.quiz.id}`, "PUT", input, "wrong"))
      .status,
    403,
  );
  assert.equal(
    (
      await request(
        `/api/quizzes/${saved.quiz.id}`,
        "DELETE",
        undefined,
        "wrong",
      )
    ).status,
    403,
  );
  assert.equal(
    (
      await request(
        `/api/quizzes/${saved.quiz.id}`,
        "PUT",
        { ...input, title: "Edited integration quiz" },
        saved.ownerToken,
      )
    ).status,
    200,
  );
  assert.equal(
    (await request(`/api/quizzes/${saved.quiz.id}`)).data.title,
    "Edited integration quiz",
  );
  const { pin, hostToken } = (
    await request("/api/sessions", "POST", { quizId: saved.quiz.id })
  ).data;
  assert.equal((await request(`/api/sessions/${pin}`)).data.phase, "lobby");
  const host = client(),
    alice = client(),
    bob = client();
  await Promise.all([host.c.start(), alice.c.start(), bob.c.start()]);
  await host.c.invoke("Watch", pin, hostToken);
  await assert.rejects(() => host.c.invoke("Start", pin, hostToken)); // no players
  await assert.rejects(() => alice.c.invoke("Watch", pin, "wrong"));
  const aliceToken = await alice.c.invoke("Join", pin, "Smoke Alice");
  await bob.c.invoke("Join", pin, "Smoke Bob");
  const impostor = client();
  await impostor.c.start();
  await assert.rejects(() => impostor.c.invoke("Join", pin, "Smoke Alice"));
  await assert.rejects(() => impostor.c.invoke("Resume", pin, "wrong"));
  await impostor.c.stop();
  await assert.rejects(() => alice.c.invoke("Start", pin, "wrong"));
  await host.c.invoke("Start", pin, hostToken);
  await waitFor(() => alice.state()?.phase === "question", "start");
  assert.equal(alice.state().correctOption, null);
  assert.equal(alice.state().leaderboard, null);
  await alice.c.invoke("Answer", pin, 1, 0);
  await waitFor(() => alice.state()?.me.answered, "answer acknowledgment");
  assert.equal(alice.state().phase, "question");
  assert.equal(alice.state().me.earned, null);
  assert.equal(alice.state().me.score, 0);
  await assert.rejects(() => alice.c.invoke("Answer", pin, 1, 0));
  await bob.c.invoke("Answer", pin, 0, 0);
  await waitFor(() => host.state()?.phase === "results", "all answered");
  assert.equal(host.state().correctOption, 1);
  assert.deepEqual(host.state().distribution, [1, 1, 0, 0]);
  assert.ok(alice.state().me.earned >= 500);
  const score = alice.state().me.score;
  await alice.c.stop();
  const resumed = client();
  await resumed.c.start();
  await resumed.c.invoke("Resume", pin, aliceToken);
  await waitFor(() => resumed.state()?.me.score === score, "resume score");
  await host.c.invoke("Next", pin, hostToken);
  await waitFor(
    () =>
      resumed.state()?.questionIndex === 1 &&
      resumed.state().phase === "question",
    "round two",
  );
  assert.equal(resumed.state().me.answered, false);
  await assert.rejects(() => resumed.c.invoke("Answer", pin, 1, 0)); // late answer from the last round
  await resumed.c.invoke("Answer", pin, 2, 1);
  await bob.c.invoke("Answer", pin, 2, 1);
  await waitFor(() => host.state()?.phase === "results", "second results");
  await host.c.invoke("Next", pin, hostToken);
  await waitFor(
    () =>
      host.state()?.questionIndex === 2 && host.state().phase === "question",
    "timer round",
  );
  await waitFor(() => host.state()?.phase === "results", "server-side timeout");
  assert.equal(host.state().answers, 0);
  await assert.rejects(() => resumed.c.invoke("Answer", pin, 0, 2));
  await host.c.invoke("Next", pin, hostToken);
  await waitFor(
    () => host.state()?.phase === "finished",
    "podium & persistence",
  );
  assert.equal(host.state().leaderboard.length, 2);
  await assert.rejects(() => host.c.invoke("Finish", pin, hostToken));
  console.log(
    `PASS: API validation, quiz persistence/edit authorization, joins, duplicate names, host authorization, hidden live correctness, two rounds, duplicate/stale answers, reconnect, server timer, podium, final save. PIN=${pin}`,
  );
} finally {
  await Promise.all(clients.map((c) => c.stop()));
  if (saved)
    assert.equal(
      (
        await request(
          `/api/quizzes/${saved.quiz.id}`,
          "DELETE",
          undefined,
          saved.ownerToken,
        )
      ).status,
      204,
    );
}
