// index.js
const express = require("express");
const { MongoClient } = require("mongodb");

const app = express();
app.use(express.json());

const port = 3000;

let db;

const startServer = async () => {
  try {
    const client = await MongoClient.connect("mongodb://localhost:27017/");
    db = client.db("todo");

    
    await db.collection("todos").deleteMany({});
    await db.collection("todos").insertMany([
      { id: "1", title: "Buy groceries" },
      { id: "2", title: "Install Aspecto" },
      { id: "3", title: "Buy my own name domain" },
    ]);

    app.listen(port, () => {
      console.log(`Example app listening on port ${port}`);
    });
  } catch (err) {
    console.error("Error starting server:", err);
  }
};

startServer();


app.get("/todo", async (req, res) => {
  try {
    const todos = await db.collection("todos").find({}).toArray();
    res.send(todos);
  } catch (err) {
    console.error("Error in /todo:", err);
    res.status(500).send({ error: "Internal server error" });
  }
});


app.get("/todo/:id", async (req, res) => {
  try {
    const todo = await db.collection("todos").findOne({ id: req.params.id });
    if (!todo) {
      return res.status(404).send({ error: "Not found" });
    }
    res.send(todo);
  } catch (err) {
    console.error("Error in /todo/:id:", err);
    res.status(500).send({ error: "Internal server error" });
  }
});

