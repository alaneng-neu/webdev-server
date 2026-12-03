import mongoose from "mongoose";
import TodosDao from "./dao";

export default function Lab6(app) {
  const dao = TodosDao();
  app.get("/lab6/status", (req, res) => {
    const { readyState, name } = mongoose.connection;
    res.json({
      mongo: readyState === mongoose.ConnectionStates.connected,
      database: name,
      state: mongoose.ConnectionStates[readyState],
      ...(!process.env.DATABASE_CONNECTION_STRING && {
        note: "DATABASE_CONNECTION_STRING not set; using local MongoDB",
      }),
    });
  });
  app.get("/lab6/todos", async (req, res) => {
    const { completed } = req.query;
    const todos = completed === undefined
      ? await dao.findAllTodos()
      : await dao.findTodosByCompleted(completed === "true");
    res.json(todos);
  });
  app.get("/lab6/todos/:todoId", async (req, res) => {
    const todo = await dao.findTodoById(req.params.todoId);
    if (!todo) {
      res.status(404).json({ message: `Unable to find todo with ID ${req.params.todoId}` });
      return;
    }
    res.json(todo);
  });
  app.post("/lab6/todos", async (req, res) => {
    res.json(await dao.createTodo(req.body));
  });
  app.put("/lab6/todos/:todoId", async (req, res) => {
    res.json(await dao.updateTodo(req.params.todoId, req.body));
  });
  app.delete("/lab6/todos/:todoId", async (req, res) => {
    res.json(await dao.deleteTodo(req.params.todoId));
  });
}
