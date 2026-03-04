require("dotenv").config();
const mysql = require("mysql2");

const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
});


connection.query(`CREATE DATABASE IF NOT EXISTS nodejs`, function (err) {
    if (err) {
        console.log("Database creation error:", err);
        return;
    }

    console.log("Database ready");


    connection.changeUser({ database: "nodejs" }, function (err) {
        if (err) {
            console.log("Database selection error:", err);
            return;
        }

        console.log("Database selected");
        createTables();
    });
});



const createTableQuery = `
CREATE TABLE IF NOT EXISTS loginuser (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  user_name VARCHAR(150) NOT NULL UNIQUE,
  user_pass VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  middle_name VARCHAR(100),
  last_name VARCHAR(100) NOT NULL,
  mobile_no VARCHAR(15) NOT NULL
)
`;

const createTasksTable = `
CREATE TABLE IF NOT EXISTS tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(150),
  task_name VARCHAR(255),
  start_date DATE,
  end_date DATE,
  status VARCHAR(50),
  CONSTRAINT fk_tasks_username
  FOREIGN KEY (username)
  REFERENCES loginuser(user_name)
  ON DELETE CASCADE
)
`;


// Function to Create Tables
function createTables() {
    connection.query(createTableQuery, function (err) {
        if (err)
            console.log("Error creating loginuser table:", err);
        else
            console.log("loginuser table ready");
    });

    connection.query(createTasksTable, function (err) {
        if (err)
            console.log("Error creating tasks table:", err);
        else
            console.log("tasks table ready");
    });
}

module.exports = connection;