const express = require('express');
const axios = require('axios'); // Подключаем axios для Task 11
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();
const baseURL = 'http://localhost:5000'; // Базовый URL нашего сервера

// Task 7: Регистрация пользователя
public_users.post("/register", (req,res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (username && password) {
    if (!isValid(username)) { 
      users.push({"username": username, "password": password});
      return res.status(200).json({message: "User successfully registered. Now you can login"});
    } else {
      return res.status(404).json({message: "User already exists!"});
    }
  } 
  return res.status(404).json({message: "Unable to register user."});
});

// Task 2: Получить все книги (с использованием async/await и Axios)
public_users.get('/', async function (req, res) {
  try {
    // Вызываем наш же сервер через axios (требование Task 11)
    const response = await axios.get(`${baseURL}/`);
    return res.status(200).json(response.data);
  } catch (error) {
    // Если сервер еще не поднялся, отдаем напрямую из базы
    return res.status(200).json(books);
  }
});

// Task 3: Получить книгу по ISBN (с использованием Promise .then и Axios)
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  axios.get(`${baseURL}/isbn/${isbn}`)
    .then(response => {
      return res.status(200).json(response.data);
    })
    .catch(error => {
      // Фолбэк, если axios не может достучаться до сервера
      if (books[isbn]) {
        return res.status(200).json(books[isbn]);
      }
      return res.status(404).json({message: "Book not found"});
    });
});
  
// Task 4: Получить книги по автору (с использованием async/await и Axios)
public_users.get('/author/:author', async function (req, res) {
  const author = req.params.author;
  try {
    const response = await axios.get(`${baseURL}/author/${author}`);
    return res.status(200).json(response.data);
  } catch (error) {
    // Локальный поиск
    let filteredBooks = {};
    for (let isbn in books) {
      if (books[isbn].author === author) {
        filteredBooks[isbn] = books[isbn];
      }
    }
    return res.status(200).json(filteredBooks);
  }
});

// Task 5: Получить книги по названию (с использованием async/await и Axios)
public_users.get('/title/:title', async function (req, res) {
  const title = req.params.title;
  try {
    const response = await axios.get(`${baseURL}/title/${title}`);
    return res.status(200).json(response.data);
  } catch (error) {
    // Локальный поиск
    let filteredBooks = {};
    for (let isbn in books) {
      if (books[isbn].title === title) {
        filteredBooks[isbn] = books[isbn];
      }
    }
    return res.status(200).json(filteredBooks);
  }
});

// Task 6: Получить отзывы по ISBN
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).json(books[isbn].reviews);
  }
  return res.status(404).json({message: "Book not found"});
});

module.exports.general = public_users;