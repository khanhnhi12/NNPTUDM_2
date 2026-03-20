const POST_API = "http://localhost:3000/posts";
const COMMENT_API = "http://localhost:3000/comments";

const generateNewId = (list) => {
  if (!list || list.length === 0) return "1";
  const maxId = Math.max(...list.map((item) => Number(item.id)));
  return String(maxId + 1);
};

const clearPostForm = () => {
  document.getElementById("post_id_txt").value = "";
  document.getElementById("post_title_txt").value = "";
  document.getElementById("post_view_txt").value = "";
  const btn = document.getElementById("btn-save-post");
  btn.value = "SAVE POST";
  btn.style.backgroundColor = "";
  document.getElementById("post_id_txt").disabled = true; // Luôn disable ID khi tạo mới
};

const clearCommentForm = () => {
  document.getElementById("cmt_id_txt").value = "";
  document.getElementById("cmt_text_txt").value = "";
  document.getElementById("cmt_postid_txt").value = "";
  const btn = document.getElementById("btn-save-cmt");
  btn.value = "SAVE COMMENT";
  btn.style.backgroundColor = "";
  document.getElementById("cmt_id_txt").disabled = true;
};

const getPosts = async () => {
  const res = await fetch(POST_API);
  return await res.json();
};

const renderPosts = (posts) => {
  const tableBody = document.getElementById("post-table-body");
  let html = "";

  posts.forEach((post) => {
    const isDeleted = post.isDeleted === true;
    const rowClass = isDeleted ? "deleted-row" : "";
    const statusText = isDeleted ? "Đã xoá" : "Hiển thị";

    html += `
      <tr class="${rowClass}">
        <td>${post.id}</td>
        <td>${post.title}</td>
        <td>${post.views}</td>
        <td>${statusText}</td>
        <td>
           <button onclick="handleDeletePost('${post.id}')" ${isDeleted ? "disabled" : ""}>Xóa</button>
           <button onclick="handleUpdatePost('${post.id}')" ${isDeleted ? "disabled" : ""}>Sửa</button>
        </td>
      </tr>
    `;
  });
  tableBody.innerHTML = html;
};

const handleSavePost = async () => {
  const idInput = document.getElementById("post_id_txt"); // Ẩn hoặc disabled
  const id = idInput.value;
  const title = document.getElementById("post_title_txt").value;
  const views = document.getElementById("post_view_txt").value;

  if (!title) {
    alert("Vui lòng nhập tiêu đề");
    return;
  }

  if (id && document.getElementById("btn-save-post").value === "UPDATE") {
    await fetch(`${POST_API}/${id}`, {
      method: "PUT", // Hoặc PATCH
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, views, isDeleted: false }),
    });
    alert("Cập nhật Post thành công!");
  } else {
    const currentPosts = await getPosts();
    const newId = generateNewId(currentPosts);

    await fetch(POST_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: newId,
        views,
        isDeleted: false,
      }),
    });
    alert(`Thêm mới Post thành công! ID: ${newId}`);
  }

  clearPostForm();
  main();
};

const handleDeletePost = async (id) => {
  if (confirm(`Bạn muốn xoá mềm bài viết ${id}?`)) {
    await fetch(`${POST_API}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isDeleted: true }),
    });
    main();
  }
};

const handleUpdatePost = async (id) => {
  const res = await fetch(`${POST_API}/${id}`);
  const data = await res.json();

  document.getElementById("post_id_txt").value = data.id;
  document.getElementById("post_title_txt").value = data.title;
  document.getElementById("post_view_txt").value = data.views;

  const btn = document.getElementById("btn-save-post");
  btn.value = "UPDATE";
  btn.style.backgroundColor = "orange";
};

const getComments = async () => {
  const res = await fetch(COMMENT_API);
  return await res.json();
};

const renderComments = (comments) => {
  const tableBody = document.getElementById("comment-table-body");
  let html = "";
  comments.forEach((cmt) => {
    const isDeleted = cmt.isDeleted === true;
    const rowClass = isDeleted ? "deleted-row" : "";

    html += `
      <tr class="${rowClass}">
        <td>${cmt.id}</td>
        <td>${cmt.text}</td>
        <td>${cmt.postId}</td>
        <td>
           <button onclick="handleDeleteComment('${cmt.id}')" ${isDeleted ? "disabled" : ""}>Xóa</button>
           <button onclick="handleUpdateComment('${cmt.id}')" ${isDeleted ? "disabled" : ""}>Sửa</button>
        </td>
      </tr>
    `;
  });
  tableBody.innerHTML = html;
};

const handleSaveComment = async () => {
  const id = document.getElementById("cmt_id_txt").value;
  const text = document.getElementById("cmt_text_txt").value;
  const postId = document.getElementById("cmt_postid_txt").value;

  if (!text || !postId) {
    alert("Nhập đủ Text và PostID");
    return;
  }

  const btnMode = document.getElementById("btn-save-cmt").value;

  if (id && btnMode === "UPDATE") {
    // UPDATE
    await fetch(`${COMMENT_API}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, postId, isDeleted: false }),
    });
    alert("Cập nhật Comment thành công!");
  } else {
    const currentCmts = await getComments();
    const newId = generateNewId(currentCmts);

    await fetch(COMMENT_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: newId,
        text,
        postId,
        isDeleted: false,
      }),
    });
    alert(`Thêm Comment mới thành công! ID: ${newId}`);
  }

  clearCommentForm();
  main();
};

const handleDeleteComment = async (id) => {
  if (confirm(`Xoá mềm comment ${id}?`)) {
    await fetch(`${COMMENT_API}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isDeleted: true }),
    });
    main();
  }
};

const handleUpdateComment = async (id) => {
  const res = await fetch(`${COMMENT_API}/${id}`);
  const data = await res.json();

  document.getElementById("cmt_id_txt").value = data.id;
  document.getElementById("cmt_text_txt").value = data.text;
  document.getElementById("cmt_postid_txt").value = data.postId;

  const btn = document.getElementById("btn-save-cmt");
  btn.value = "UPDATE";
  btn.style.backgroundColor = "orange";
};

const main = async () => {
  // Lấy dữ liệu song song
  const [posts, comments] = await Promise.all([getPosts(), getComments()]);

  renderPosts(posts);
  renderComments(comments);
};

document
  .getElementById("btn-save-post")
  .addEventListener("click", handleSavePost);
document
  .getElementById("btn-save-cmt")
  .addEventListener("click", handleSaveComment);

main();
