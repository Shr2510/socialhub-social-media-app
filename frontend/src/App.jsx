import { useState, useEffect, useCallback } from "react";
import Auth from "./Auth";
import API from "./api";
import "./App.css";

function App() {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user")) || null
  );

  const [posts, setPosts] = useState([]);
  const [text, setText] = useState("");
  const [image, setImage] = useState("");
  const [commentInputs, setCommentInputs] = useState({});

  // Fetch all posts
  const fetchPosts = useCallback(async () => {
    try {
      const response = await API.get("/posts");
      setPosts(response.data);
    } catch (error) {
      console.log("Error fetching posts:", error);
    }
  }, []);

  // Fetch posts whenever user logs in
  useEffect(() => {
    if (user) {
      fetchPosts();
    }
  }, [user, fetchPosts]);

  // Create post
  const createPost = async (e) => {
    e.preventDefault();

    if (!text.trim() && !image.trim()) {
      alert("Please add text or an image");
      return;
    }

    try {
      await API.post("/posts", {
        text,
        image,
        username: user.username
      });

      setText("");
      setImage("");
      fetchPosts();
    } catch (error) {
      alert(error.response?.data?.message || "Unable to create post");
    }
  };

  // Like or unlike post
  const handleLike = async (postId) => {
    try {
      await API.put(`/posts/${postId}/like`);
      fetchPosts();
    } catch (error) {
      alert("Please login again");
    }
  };

  // Add comment
  const addComment = async (postId) => {
    const comment = commentInputs[postId];

    if (!comment?.trim()) return;

    try {
      await API.post(`/posts/${postId}/comments`, {
        text: comment,
        username: user.username
      });

      setCommentInputs({
        ...commentInputs,
        [postId]: ""
      });

      fetchPosts();
    } catch (error) {
      alert("Unable to add comment");
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setPosts([]);
  };

  if (!user) {
    return <Auth onAuthSuccess={setUser} />;
  }

  return (
    <div className="app">
      <nav className="navbar">
        <h2>SocialHub</h2>

        <div>
          <span>Welcome, {user.username}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </nav>

      <main className="feed-container">
        <section className="create-post">
          <h2>Create a Post</h2>

          <form onSubmit={createPost}>
            <textarea
              placeholder="What's on your mind?"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />

            <input
              type="text"
              placeholder="Enter image URL (optional)"
              value={image}
              onChange={(e) => setImage(e.target.value)}
            />

            <button type="submit">Publish Post</button>
          </form>
        </section>

        <h2>Public Feed</h2>

        {posts.length === 0 && (
          <p>No posts yet. Be the first to post!</p>
        )}

        {posts.map((post) => (
          <div className="post-card" key={post._id}>
            <h3>{post.username}</h3>

            <p>{post.text}</p>

            {post.image && (
              <img
                src={post.image}
                alt="Post"
                style={{ maxWidth: "100%", borderRadius: "10px" }}
              />
            )}

            <div className="post-actions">
              <button onClick={() => handleLike(post._id)}>
                ❤️ {post.likes.length} Likes
              </button>
            </div>

            <h4>Comments ({post.comments.length})</h4>

            {post.comments.map((comment, index) => (
              <p key={comment._id || index}>
                <strong>{comment.username}:</strong> {comment.text}
              </p>
            ))}

            <div>
              <input
                type="text"
                placeholder="Write a comment..."
                value={commentInputs[post._id] || ""}
                onChange={(e) =>
                  setCommentInputs({
                    ...commentInputs,
                    [post._id]: e.target.value
                  })
                }
              />

              <button onClick={() => addComment(post._id)}>
                Comment
              </button>
            </div>
          </div>
        ))}
      </main>
    </div>
  );
}

export default App;