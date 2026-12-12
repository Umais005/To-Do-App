import "dotenv/config";
import express from "express";
import mongoose from "mongoose";

const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const todoSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    date: { type: Date, default: Date.now },
});

const Todo = mongoose.model("Todo", todoSchema);

// Render index view
app.get("/", async (req, res) => {
    try {
        const todos = await Todo.find().sort({ date: -1 });
        res.render("index", { todos });
    } catch (err) {
        console.error(err);
        res.status(500).send("Error loading todos");
    }
});

// Insert new todo
app.post("/todo", async (req, res) => {
    try {
        const title = req.body.title?.trim();
        const description = req.body.description?.trim() || "";
        if (title) {
            await Todo.create({ title, description });
        }
        res.redirect("/");
    } catch (err) {
        console.error(err);
        res.status(500).send("Error creating todo");
    }
});

// Update existing todo
app.post("/todo/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const title = req.body.title?.trim();
        const description = req.body.description?.trim() || "";
        if (mongoose.isValidObjectId(id) && title) {
            await Todo.findByIdAndUpdate(id, { title, description });
        }
        res.redirect("/");
    } catch (err) {
        console.error(err);
        res.status(500).send("Error updating todo");
    }
});

// Delete todo
app.delete("/todo/:id", async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ error: "Invalid ID" });
        }
        await Todo.findByIdAndDelete(id);
        res.status(200).json({ message: "Todo deleted" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Error deleting todo" });
    }
});

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("Connected to Database");
        app.listen(PORT, () =>
            console.log(`Server is running on http://localhost:${PORT}`)
        );
    })
    .catch((e) => console.error(`${e}: error while connecting to the database`));