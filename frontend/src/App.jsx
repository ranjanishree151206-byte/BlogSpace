
import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:5000/api";

function App() {
  const [posts, setPosts] = useState([]);
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user") || "null")
  );

  const [authMode, setAuthMode] = useState("login");
  const [authOpen, setAuthOpen] = useState(false);
  const [authData, setAuthData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [postData, setPostData] = useState({
    title: "",
    content: "",
  });

  const [editingId, setEditingId] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");

  const authHeaders = {
    headers: { Authorization: `Bearer ${token}` },
  };

  // FETCH POSTS
  const fetchPosts = async () => {
    try {
      const response = await axios.get(`${API}/posts`);
      setPosts(response.data);
    } catch (error) {
      console.log("Failed to load posts");
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // LOGIN AND SIGNUP
  const handleAuth = async (e) => {
    e.preventDefault();

    try {
      const endpoint =
        authMode === "signup" ? "/auth/register" : "/auth/login";

      const response = await axios.post(
        `${API}${endpoint}`,
        authData
      );

      if (authMode === "signup") {
        alert("Registration successful! Please login.");
        setAuthMode("login");
        setAuthData({ name: "", email: "", password: "" });
        return;
      }

      const { token: newToken, user: newUser } = response.data;

      localStorage.setItem("token", newToken);
      localStorage.setItem("user", JSON.stringify(newUser));

      setToken(newToken);
      setUser(newUser);
      setAuthOpen(false);
      setAuthData({ name: "", email: "", password: "" });

      alert("Login successful!");
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong");
    }
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken("");
    setUser(null);
    setSelectedPost(null);
    alert("Logged out successfully");
  };

  // CREATE OR UPDATE POST
  const handlePostSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      setAuthOpen(true);
      return;
    }

    try {
      if (editingId) {
        await axios.put(
          `${API}/posts/${editingId}`,
          postData,
          authHeaders
        );
        alert("Blog updated successfully!");
      } else {
        await axios.post(`${API}/posts`, postData, authHeaders);
        alert("Blog published successfully!");
      }

      setPostData({ title: "", content: "" });
      setEditingId(null);
      fetchPosts();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save blog");
    }
  };

  // EDIT POST
  const handleEdit = (post) => {
    setEditingId(post._id);
    setPostData({
      title: post.title,
      content: post.content,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // DELETE POST
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this blog?")) {
      return;
    }

    try {
      await axios.delete(`${API}/posts/${id}`, authHeaders);
      fetchPosts();
      if (selectedPost?._id === id) setSelectedPost(null);
      alert("Blog deleted successfully!");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete blog");
    }
  };

  // OPEN BLOG AND FETCH COMMENTS
  const openPost = async (post) => {
    setSelectedPost(post);
    setCommentText("");

    try {
      const response = await axios.get(
        `${API}/comments/${post._id}`
      );
      setComments(response.data);
    } catch (error) {
      setComments([]);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ADD COMMENT
  const handleComment = async (e) => {
    e.preventDefault();

    if (!token) {
      setAuthOpen(true);
      return;
    }

    if (!commentText.trim()) return;

    try {
      await axios.post(
        `${API}/comments/${selectedPost._id}`,
        { text: commentText },
        authHeaders
      );

      setCommentText("");

      const response = await axios.get(
        `${API}/comments/${selectedPost._id}`
      );
      setComments(response.data);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to add comment");
    }
  };

  // DELETE COMMENT
  const handleDeleteComment = async (id) => {
    if (!window.confirm("Delete this comment?")) return;

    try {
      await axios.delete(`${API}/comments/${id}`, authHeaders);
      setComments(comments.filter((comment) => comment._id !== id));
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete comment");
    }
  };

  return (
    <div className="app">
      {/* NAVBAR */}
      <nav className="navbar">
        <a
          href="#home"
          className="logo"
          onClick={() => setSelectedPost(null)}
        >
          Blog<span>Space.</span>
        </a>

        <div className="nav-right">
          <a href="#home" onClick={() => setSelectedPost(null)}>
            Home
          </a>

          {user ? (
            <>
              <span className="welcome">Hi, {user.name}</span>
              <button className="nav-btn logout" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <button
              className="nav-btn"
              onClick={() => {
                setAuthMode("login");
                setAuthOpen(true);
              }}
            >
              Login / Signup
            </button>
          )}
        </div>
      </nav>

      {/* HERO */}
      <section className="hero" id="home">
        <div className="hero-content">
          <p className="eyebrow">WELCOME TO BLOGSPACE</p>
          <h1>
            Share Your Ideas.
            <br />
            <span>Inspire The World.</span>
          </h1>
          <p>
            A place to share your thoughts, stories, experiences
            and creativity with everyone.
          </p>
          <button
            className="primary-btn"
            onClick={() => {
              if (!token) {
                setAuthOpen(true);
              } else {
                document.getElementById("create-blog")?.scrollIntoView({
                  behavior: "smooth",
                });
              }
            }}
          >
            Start Writing
          </button>
        </div>
        <div className="hero-art">✍️</div>
      </section>

      {/* CREATE BLOG */}
      {user && !selectedPost && (
        <section className="create-section" id="create-blog">
          <h2>{editingId ? "Edit Your Blog" : "Create a New Blog"}</h2>

          <form className="post-form" onSubmit={handlePostSubmit}>
            <input
              type="text"
              placeholder="Enter your blog title"
              value={postData.title}
              onChange={(e) =>
                setPostData({ ...postData, title: e.target.value })
              }
              required
            />

            <textarea
              placeholder="Write your story here..."
              value={postData.content}
              onChange={(e) =>
                setPostData({ ...postData, content: e.target.value })
              }
              rows="6"
              required
            />

            <div className="form-actions">
              <button type="submit" className="primary-btn">
                {editingId ? "Update Blog" : "Publish Blog"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => {
                    setEditingId(null);
                    setPostData({ title: "", content: "" });
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>
      )}

      {/* BLOG DETAILS */}
      {selectedPost ? (
        <section className="detail-section">
          <button
            className="back-btn"
            onClick={() => setSelectedPost(null)}
          >
            ← Back to Blogs
          </button>

          <article className="detail-card">
            <p className="eyebrow">BLOGSPACE STORY</p>
            <h1>{selectedPost.title}</h1>
            <p className="post-author">
              By {selectedPost.author?.name || "Unknown Author"}
            </p>
            <div className="detail-content">{selectedPost.content}</div>
          </article>

          <div className="comments-section">
            <h2>Comments ({comments.length})</h2>

            <form className="comment-form" onSubmit={handleComment}>
              <input
                type="text"
                placeholder="Write a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                required
              />
              <button className="primary-btn" type="submit">
                Comment
              </button>
            </form>

            {comments.map((comment) => (
              <div className="comment-card" key={comment._id}>
                <div>
                  <strong>{comment.author?.name || "User"}</strong>
                  <p>{comment.text}</p>
                </div>

                {user && user.id === comment.author?._id && (
                  <button
                    className="delete-comment"
                    onClick={() => handleDeleteComment(comment._id)}
                  >
                    Delete
                  </button>
                )}
              </div>
            ))}

            {comments.length === 0 && (
              <p className="empty-message">No comments yet. Be the first!</p>
            )}
          </div>
        </section>
      ) : (
        <>
          {/* BLOG LIST */}
          <section className="blogs-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">EXPLORE STORIES</p>
                <h2>Latest Blogs</h2>
              </div>
              <span>{posts.length} Posts</span>
            </div>

            <div className="blog-grid">
              {posts.map((post) => (
                <article className="blog-card" key={post._id}>
                  <div className="blog-card-top">✦ BLOGSPACE</div>

                  <div className="blog-card-body">
                    <p className="blog-date">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </p>

                    <h3>{post.title}</h3>

                    <p className="blog-description">
                      {post.content.length > 130
                        ? post.content.slice(0, 130) + "..."
                        : post.content}
                    </p>

                    <p className="post-author">
                      By {post.author?.name || "Unknown Author"}
                    </p>

                    <button
                      className="read-btn"
                      onClick={() => openPost(post)}
                    >
                      Read More →
                    </button>

                    {user && user.id === post.author?._id && (
                      <div className="blog-actions">
                        <button onClick={() => handleEdit(post)}>
                          Edit
                        </button>
                        <button onClick={() => handleDelete(post._id)}>
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>

            {posts.length === 0 && (
              <p className="empty-message">
                No blogs published yet. Be the first to share a story!
              </p>
            )}
          </section>
        </>
      )}

      {/* AUTH MODAL */}
      {authOpen && (
        <div className="auth-overlay">
          <div className="auth-box">
            <button
              className="close-btn"
              onClick={() => setAuthOpen(false)}
            >
              ×
            </button>

            <h2>{authMode === "login" ? "Welcome Back!" : "Join BlogSpace"}</h2>
            <p>
              {authMode === "login"
                ? "Login to continue your blogging journey."
                : "Create an account and start sharing."}
            </p>

            <form onSubmit={handleAuth}>
              {authMode === "signup" && (
                <input
                  type="text"
                  placeholder="Full Name"
                  value={authData.name}
                  onChange={(e) =>
                    setAuthData({ ...authData, name: e.target.value })
                  }
                  required
                />
              )}

              <input
                type="email"
                placeholder="Email Address"
                value={authData.email}
                onChange={(e) =>
                  setAuthData({ ...authData, email: e.target.value })
                }
                required
              />

              <input
                type="password"
                placeholder="Password"
                value={authData.password}
                onChange={(e) =>
                  setAuthData({ ...authData, password: e.target.value })
                }
                required
              />

              <button type="submit" className="primary-btn auth-submit">
                {authMode === "login" ? "Login" : "Sign Up"}
              </button>
            </form>

            <p className="auth-switch">
              {authMode === "login"
                ? "Don't have an account?"
                : "Already have an account?"}

              <button
                onClick={() =>
                  setAuthMode(authMode === "login" ? "signup" : "login")
                }
              >
                {authMode === "login" ? "Sign Up" : "Login"}
              </button>
            </p>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="footer">
        <h2>Blog<span>Space.</span></h2>
        <p>Share your thoughts. Inspire the world.</p>
        <p>© 2026 BlogSpace. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
