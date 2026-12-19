// Showing the list of posts.

function createElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function createButton(text, className, onClick) {
  const button = createElement("button", text);
  button.type = "button";
  button.className = className;
  button.addEventListener("click", onClick);
  return button;
}

function getFavorites() {
  return JSON.parse(localStorage.getItem("newsFavorites") || "[]");
}

function saveFavorites(favorites) {
  localStorage.setItem("newsFavorites", JSON.stringify(favorites));
}


//toggle the favorite
function toggleFavorite(id) {
  const favorites = getFavorites();

  if (favorites.includes(id)) {
    const updatedFavorites = favorites.filter((favoriteId) => favoriteId !== id);
    saveFavorites(updatedFavorites);
  } else {
    favorites.push(id);
    saveFavorites(favorites);
  }

  showPosts();
}


function createPost(post) {
  const item = document.createElement("li");
  const date = new Date(post.createdAt).toLocaleString();
  const info = createElement("small", post.author + " · " + date);

  // TODO Step 4: if post.updatedAt is not the same as post.createdAt,
  // add a <span class="edited"> with the text " · edited" to info.

  if (post.updatedAt !== post.createdAt) {
    const editSpan = createElement("span", " . edited");
    editSpan.classList.add("edited");
    info.append(editSpan);
  }

  item.append(
    createElement("h3", post.title),
    createElement("p", post.text),
    info,
  );

  //favorite part
  const favorites = getFavorites();
  const isFavorite = favorites.includes(post.id);

  const favoriteButton = createButton(
    isFavorite ? "♥" : "♡",
    isFavorite ? "favorite active" : "favorite",
    () => toggleFavorite(post.id),
  );

  item.append(favoriteButton);
///
  if (getKeys()[post.id]) {
    const actions = document.createElement("div");
    actions.className = "actions";
    actions.append(
      createButton("Edit", "secondary", () => startEdit(post)),
      createButton("Rename", "secondary", () => renamePost(post)),
      createButton("Delete", "danger", () => deletePost(post.id)),
    );
    item.append(actions);
  }

  return item;
}

function renderPosts(posts) {
  list.innerHTML = "";
  statusBox.className = "";
  statusBox.textContent = "";

  if (allPosts.length === 0) {
    statusBox.textContent = "No news yet. Write the first one!";
  } else if (posts.length === 0) {
    statusBox.textContent = "No posts match your filters.";
  }

  // TODO Step 3: set countBox.textContent to "Showing 3 of 12 posts".
  // 3 is posts.length, 12 is allPosts.length. If allPosts is empty, use "".
  if (allPosts.length === 0) {
    countBox.textContent ='';
  }
  else {
    countBox.textContent =`Showing ${posts.length} of ${allPosts.length} posts`;
  }



  posts.forEach((post) => list.append(createPost(post)));
}

// Takes all posts and returns only the ones to show: search, mine only, sort.
function getVisiblePosts() {
  let posts = [...allPosts];

  
  // TODO Step 1: keep only the posts whose title includes the search text.
  // Use searchInput.value, trim() and toLowerCase() on both sides.

  posts= posts.filter((post) => {
    const trimTitle = post.title.trim().toLowerCase();
    const trimValue = searchInput.value.trim().toLowerCase();   //هنا يسوي سيرتش بكل الحالات سواء لور كيس او ابر كيس يطلع كل الريزولتس

    return trimTitle.includes(trimValue);
  } );
  // TODO Step 2: sort the posts by createdAt. The value of sortSelect is "newest" or "oldest".

  console.log(sortSelect.value);
  
  if (sortSelect.value === 'newest') {
     posts.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)); 
  }
  else {
     posts.sort((a,b) => new Date(a.createdAt) - new Date(b.createdAt)); 

  }
  // TODO Step 3: if mineInput.checked, keep only the posts with a key in getKeys().
  if (mineInput.checked) {
    posts = posts.filter((p) => getKeys()[p.id]);
    
  }
  //favorite check
  if (favoritesInput.checked) {
  const favorites = getFavorites();
  posts = posts.filter((post) => favorites.includes(post.id));
  }

  return posts;
}

function showPosts() {
  renderPosts(getVisiblePosts());
}

function showLoading() {
  list.innerHTML = "";
  statusBox.className = "";
  statusBox.textContent = "Loading...";
  countBox.textContent = "";
}

function showError(message) {
  statusBox.className = "error";
  statusBox.textContent = "Error: " + message + " ";
  statusBox.append(createButton("Retry", "secondary", loadPosts));
}

async function loadPosts() {
  showLoading();

  try {
    allPosts = await request("/posts");
    showPosts();
  } catch (error) {
    showError(error.message);
  }
}
