import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

export default function EditPost() {
  const [form, setForm] = useState({
    name: "",
    comment: ""
  });
  const params = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchData() {
      const id = params.id.toString();
      const response = await fetch(`https://localhost:3001/post/${id}`);

      if (!response.ok) {
        const message = `An error has occurred: ${response.statusText}`;
        window.alert(message);
        return;
      }

      const post = await response.json();
      if (!post) {
        window.alert(`Post with id ${id} not found`);
        navigate("/");
        return;
      }

      setForm(post);
    }

    fetchData();
    return;
  }, [params.id, navigate]);

  function updateForm(value) {
    return setForm((prev) => {
      return { ...prev, ...value };
    });
  }

  async function onSubmit(e) {
    e.preventDefault();
    const editedPost = {
      name: form.name,
      comment: form.comment
    };

    await fetch(`https://localhost:3001/post/${params.id}`, {
      method: "PATCH",
      body: JSON.stringify(editedPost),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem("token")}`
      },
    });

    navigate("/");
  }

  return (
    <div>
      <h3>Update Post</h3>
      <form onSubmit={onSubmit}>
        <div className="form-group">
          <label htmlFor="name">Name: </label>
          <input
            type="text"
            className="form-control"
            id="name"
            value={form.name}
            onChange={(e) => updateForm({ name: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label htmlFor="comment">Comment: </label>
          <input
            type="text"
            className="form-control"
            id="comment"
            value={form.comment}
            onChange={(e) => updateForm({ comment: e.target.value })}
          />
        </div>
        <br />

        <div className="form-group">
          <input
            type="submit"
            value="Update Post"
            className="btn btn-primary"
          />
        </div>
      </form>
    </div>
  );
}
