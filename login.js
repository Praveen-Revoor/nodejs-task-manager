const express = require("express");
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/assetes", express.static("assetes"));
app.use(express.static(__dirname));

const bodyParser = require("body-parser");
const encoder = bodyParser.urlencoded();
const connection = require("./config/db");
const bcrypt = require("bcrypt");


app.get("/", function (req, res) {
  res.sendFile(__dirname + "/index.html");
});

// Register GET
app.get("/register", function (req, res) {
  res.sendFile(__dirname + "/register.html");
});
app.post("/register", encoder, async function (req, res) {

  let first_name = req.body.first_name;
  let middle_name = req.body.middle_name;
  let last_name = req.body.last_name;
  let mobile_no = req.body.mobile_no;
  let email = req.body.email;
  let password = req.body.password;

  const hashedPassword = await bcrypt.hash(password, 10);

  connection.query(
    "INSERT INTO loginuser (first_name,middle_name,last_name,mobile_no, user_name, user_pass) VALUES (?, ?, ?, ?, ?, ?)",
    [first_name, middle_name, last_name, mobile_no, email, hashedPassword],
    function (error, results) {

      if (error) {
        console.log(error);
        if (error.code === 'ER_DUP_ENTRY') {
          return res.send(`
            <script>
              alert("This email is already registered! Please login instead.");
              window.location.href="/";
            </script>
          `);
        }
        return res.send("Error while registering");
      }

      res.send(`
        <script>
          alert("Registered Successfully!");
          window.location.href="/";
        </script>
      `);
    }
  );
});

app.post("/login", encoder, function (req, res) {

  let username = req.body.username;
  let password = req.body.password;

  connection.query(
    "SELECT * FROM loginuser WHERE user_name=?",
    [username],
    async function (error, results) {

      if (error) {
        console.log(error);
        return res.send("Database Error");
      }

      if (results.length === 0) {
        return res.send("User not found");
      }

      const user = results[0];
      const match = await bcrypt.compare(password, user.user_pass);

      if (match) {
        res.redirect("/welcome?user=" + username);
      } else {
        res.send(`
          <!doctype html>
          <html>
          <head>
            <link rel="stylesheet" href="/assetes/style.css">
          </head>
          <body>
            <section class="box">
              <div class="form">
                <h2>Login User</h2>

                <p style="color:red; text-align:center;">
                  Wrong username or password
                </p>

                <form action="/login" method="post">
                  <input type="email" name="username"
                    class="input-field"
                    placeholder="Username" required>

                  <input type="password" name="password"
                    class="input-field"
                    placeholder="Password" required>

                  <input type="submit" class="btn" value="LOGIN">
                </form>
              </div>
            </section>
          </body>
          </html>
        `);
      }
    },
  );
});

// when login is success
app.get("/welcome", function (req, res) {
  res.sendFile(__dirname + "/welcome.html");
});

app.listen(process.env.PORT || 5500);

// ================= TASK MANAGEMENT =================
// Get tasks of logged user
app.get("/tasks", function (req, res) {

  let username = req.query.user;

  connection.query(
    "SELECT * FROM tasks WHERE username=?",
    [username],
    function (err, results) {

      if (err) {
        console.log(err);
        return res.send("Database error");
      }
      res.json(results);
    }
  );
});

// Add Task
app.post("/addtask", function (req, res) {

  let username = req.body.username;
  let task_name = req.body.task_name;
  let start_date = req.body.start_date;
  let end_date = req.body.end_date;
  let status = req.body.status;

  connection.query(
    "INSERT INTO tasks(username,task_name,start_date,end_date,status) VALUES(?,?,?,?,?)",
    [username, task_name, start_date, end_date, status],
    function (err) {

      if (err) {
        console.log(err);
        return res.send("Insert Error");
      }

      res.redirect("/welcome?user=" + username);
    }
  );
});


app.get("/deletetask", function (req, res) {

  let id = req.query.id;
  let username = req.query.user;

  connection.query(
    "DELETE FROM tasks WHERE id=?",
    [id],
    function (err) {

      if (err) {
        console.log(err);
        return res.send("Delete Error");
      }

      res.redirect("/welcome?user=" + username);
    }
  );
});

app.get("/logout", (req, res) => {
  res.redirect("/index.html");
});

process.on("SIGINT", function () {
  connection.end(function () {
    console.log("Database connection closed");
    process.exit(0);
  });
});