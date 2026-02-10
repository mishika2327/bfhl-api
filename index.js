const express = require("express");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const EMAIL = process.env.EMAIL;

/* ---------------- HELPER FUNCTIONS ---------------- */

function fibonacci(n) {
  if (n < 0) throw new Error("Invalid number");
  let arr = [0, 1];
  for (let i = 2; i < n; i++) arr.push(arr[i - 1] + arr[i - 2]);
  return arr.slice(0, n);
}

function isPrime(num) {
  if (num <= 1) return false;
  for (let i = 2; i * i <= num; i++)
    if (num % i === 0) return false;
  return true;
}

function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

function lcm(a, b) {
  return (a * b) / gcd(a, b);
}

/* ---------------- HEALTH ---------------- */

app.get("/health", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: EMAIL
  });
});

/* ---------------- POST BFHL ---------------- */

app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;

    if (!body || Object.keys(body).length !== 1) {
      return res.status(400).json({
        is_success: false,
        message: "Exactly one key required"
      });
    }

    const key = Object.keys(body)[0];
    const value = body[key];

    let result;

    switch (key) {

      case "fibonacci":
        if (typeof value !== "number")
          throw new Error("Invalid fibonacci input");
        result = fibonacci(value);
        break;

      case "prime":
        if (!Array.isArray(value))
          throw new Error("Invalid prime input");
        result = value.filter(isPrime);
        break;

      case "hcf":
        if (!Array.isArray(value))
          throw new Error("Invalid hcf input");
        result = value.reduce((a, b) => gcd(a, b));
        break;

      case "lcm":
        if (!Array.isArray(value))
          throw new Error("Invalid lcm input");
        result = value.reduce((a, b) => lcm(a, b));
        break;

      case "AI":
        if (typeof value !== "string")
          throw new Error("Invalid AI input");

        const geminiRes = await axios.post(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
          {
            contents: [{ parts: [{ text: value }] }]
          },
          {
            headers: {
              "x-goog-api-key": process.env.GEMINI_API_KEY,
              "Content-Type": "application/json"
            }
          }
        );

        result =
          geminiRes.data.candidates[0].content.parts[0].text
            .split(" ")[0]; // single word
        break;

      default:
        return res.status(400).json({
          is_success: false,
          message: "Invalid key"
        });
    }

    return res.status(200).json({
      is_success: true,
      official_email: EMAIL,
      data: result
    });

  } catch (err) {
    return res.status(500).json({
      is_success: false,
      message: err.message
    });
  }
});

/* ---------------- SERVER ---------------- */

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Server running"));