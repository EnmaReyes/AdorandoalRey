const express = require("express");
const {
  addComments,
  addHeart,
  addPost,
  addResponseComment,
  deleteComments,
  deleteHeart,
  deletePost,
  deleteResponse,
  getPostByID,
  getPostByTitle,
  getPosts,
  updatePost,
} = require("../controllers/post.js");

const router = express.Router();

router.get("/", getPosts);
router.get("/search", getPostByTitle);
router.get("/:id", getPostByID);
router.post("/", addPost);
router.delete("/:id", deletePost);
router.put("/:id", updatePost);

// Comentarios
router.post("/:postId", addComments);
router.delete("/:postId/:commentId", deleteComments);
router.post("/:postId/response", addResponseComment);
router.delete("/:postId/response/:replyId", deleteResponse);

// Likes
router.post("/:postId/:hearts", addHeart);
router.delete("/:postId/:hearts/:heartId", deleteHeart);

module.exports = router;
