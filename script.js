const audio = new Audio();

const trackList = document.querySelector("#trackList");
const playButton = document.querySelector("#playBtn");
const heroPlayButton = document.querySelector("#heroPlay");
const nextButton = document.querySelector("#nextBtn");
const previousButton = document.querySelector("#prevBtn");
const shuffleButton = document.querySelector("#shuffleBtn");
const repeatButton = document.querySelector("#repeatBtn");
const progressBar = document.querySelector("#progress");
const currentTimeElement = document.querySelector("#currentTime");
const durationElement = document.querySelector("#totalTime");
const volumeControl = document.querySelector("#volume");
const filePicker = document.querySelector("#filePicker");
const searchInput = document.querySelector("#searchInput");
const playerTitle = document.querySelector("#playerTitle");
const playerArtist = document.querySelector("#playerArtist");
const sideTitle = document.querySelector("#sideTitle");
const sideArtist = document.querySelector("#sideArtist");
const playerHeart = document.querySelector("#playerHeart");

let songs = [];
let currentIndex = -1;
let isShuffleEnabled = false;
let isRepeatEnabled = false;
const likedSongs = new Set();

function formatTime(time) {
  if (!Number.isFinite(time)) return "0:00";

  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function updatePlayButton() {
  const isPlaying = !audio.paused;
  playButton.textContent = isPlaying ? "❚❚" : "▶";
  playButton.setAttribute("aria-label", isPlaying ? "Pausar" : "Reproduzir");
}

function updateFavoriteButtons() {
  const currentSong = songs[currentIndex];
  const isLiked = currentSong && likedSongs.has(currentSong.url);

  playerHeart.classList.toggle("liked", Boolean(isLiked));
  playerHeart.textContent = isLiked ? "♥" : "♡";
  playerHeart.setAttribute("aria-pressed", String(Boolean(isLiked)));
}

function loadSong(index) {
  const song = songs[index];
  if (!song) return;

  currentIndex = index;
  audio.src = song.url;
  audio.load();

  playerTitle.textContent = song.title;
  playerArtist.textContent = song.artist;
  sideTitle.textContent = song.title;
  sideArtist.textContent = song.artist;
  currentTimeElement.textContent = "0:00";
  durationElement.textContent = "0:00";
  progressBar.value = 0;

  trackList.querySelectorAll(".track-row").forEach((row, rowIndex) => {
    row.classList.toggle("playing", rowIndex === currentIndex);
  });

  updateFavoriteButtons();
  updatePlayButton();
}

function playSong() {
  if (!songs.length) {
    filePicker.click();
    return;
  }

  if (currentIndex < 0) loadSong(0);

  audio.play().catch((error) => {
    console.error("Erro ao reproduzir música:", error);
    updatePlayButton();
  });
}

function togglePlay() {
  if (audio.paused) {
    playSong();
  } else {
    audio.pause();
  }
}

function nextSong() {
  if (!songs.length) return;

  let nextIndex = currentIndex + 1;
  if (isShuffleEnabled && songs.length > 1) {
    nextIndex = Math.floor(Math.random() * (songs.length - 1));
    if (nextIndex >= currentIndex) nextIndex += 1;
  } else if (nextIndex >= songs.length) {
    nextIndex = 0;
  }

  loadSong(nextIndex);
  playSong();
}

function previousSong() {
  if (!songs.length) return;

  const previousIndex = currentIndex <= 0 ? songs.length - 1 : currentIndex - 1;
  loadSong(previousIndex);
  playSong();
}

function renderSongs() {
  trackList.replaceChildren();

  songs.forEach((song, index) => {
    const row = document.createElement("div");
    row.className = "track-row";
    row.dataset.index = String(index);

    const number = document.createElement("span");
    number.className = "track-number";
    number.textContent = String(index + 1).padStart(2, "0");

    const thumb = document.createElement("div");
    thumb.className = "track-thumb thumb-orange";
    thumb.textContent = "♫";

    const info = document.createElement("div");
    info.className = "track-info";

    const title = document.createElement("strong");
    title.textContent = song.title;

    const artist = document.createElement("span");
    artist.textContent = song.artist;
    info.append(title, artist);

    const album = document.createElement("span");
    album.className = "track-album";
    album.textContent = "Arquivo local";

    const duration = document.createElement("span");
    duration.className = "track-duration";
    duration.textContent = "—";

    const favorite = document.createElement("button");
    favorite.className = "heart-btn";
    favorite.type = "button";
    favorite.textContent = likedSongs.has(song.url) ? "♥" : "♡";
    favorite.classList.toggle("liked", likedSongs.has(song.url));
    favorite.setAttribute("aria-label", "Favoritar música");
    favorite.setAttribute("aria-pressed", String(likedSongs.has(song.url)));

    row.append(number, thumb, info, album, duration, favorite);
    trackList.append(row);
  });

  applySearch();
}

function addFiles(files) {
  const audioFiles = Array.from(files).filter((file) => file.type.startsWith("audio/"));
  if (!audioFiles.length) return;

  audio.pause();
  audio.removeAttribute("src");
  audio.load();
  songs.forEach((song) => URL.revokeObjectURL(song.url));
  likedSongs.clear();

  songs = audioFiles.map((file) => ({
    title: file.name.replace(/\.[^.]+$/, ""),
    artist: "Arquivo local",
    url: URL.createObjectURL(file)
  }));

  renderSongs();
  loadSong(0);
}

function updateProgress() {
  if (!Number.isFinite(audio.duration)) return;

  progressBar.value = String((audio.currentTime / audio.duration) * 100);
  currentTimeElement.textContent = formatTime(audio.currentTime);
  durationElement.textContent = formatTime(audio.duration);
}

function applySearch() {
  const query = searchInput.value.trim().toLocaleLowerCase();

  trackList.querySelectorAll(".track-row").forEach((row) => {
    row.style.display = row.textContent.toLocaleLowerCase().includes(query) ? "" : "none";
  });

  document.querySelectorAll(".album-card").forEach((card) => {
    card.style.display = card.textContent.toLocaleLowerCase().includes(query) ? "" : "none";
  });
}

playButton.addEventListener("click", togglePlay);
heroPlayButton.addEventListener("click", () => filePicker.click());
nextButton.addEventListener("click", nextSong);
previousButton.addEventListener("click", previousSong);

shuffleButton.addEventListener("click", () => {
  isShuffleEnabled = !isShuffleEnabled;
  shuffleButton.classList.toggle("active", isShuffleEnabled);
  shuffleButton.setAttribute("aria-pressed", String(isShuffleEnabled));
});

repeatButton.addEventListener("click", () => {
  isRepeatEnabled = !isRepeatEnabled;
  repeatButton.classList.toggle("active", isRepeatEnabled);
  repeatButton.setAttribute("aria-pressed", String(isRepeatEnabled));
});

filePicker.addEventListener("change", () => {
  addFiles(filePicker.files);
  filePicker.value = "";
});

trackList.addEventListener("click", (event) => {
  const row = event.target.closest(".track-row");
  if (!row) return;

  if (event.target.closest(".heart-btn")) {
    const song = songs[Number(row.dataset.index)];
    if (!song) return;

    if (likedSongs.has(song.url)) {
      likedSongs.delete(song.url);
    } else {
      likedSongs.add(song.url);
    }

    const favorite = row.querySelector(".heart-btn");
    const isLiked = likedSongs.has(song.url);
    favorite.classList.toggle("liked", isLiked);
    favorite.textContent = isLiked ? "♥" : "♡";
    favorite.setAttribute("aria-pressed", String(isLiked));
    if (Number(row.dataset.index) === currentIndex) updateFavoriteButtons();
    return;
  }

  const index = Number(row.dataset.index);
  if (!songs.length) {
    filePicker.click();
  } else if (index === currentIndex) {
    togglePlay();
  } else {
    loadSong(index);
    playSong();
  }
});

playerHeart.addEventListener("click", () => {
  const song = songs[currentIndex];
  if (!song) return;

  if (likedSongs.has(song.url)) {
    likedSongs.delete(song.url);
  } else {
    likedSongs.add(song.url);
  }

  const row = trackList.querySelector(`[data-index="${currentIndex}"] .heart-btn`);
  if (row) {
    const isLiked = likedSongs.has(song.url);
    row.classList.toggle("liked", isLiked);
    row.textContent = isLiked ? "♥" : "♡";
    row.setAttribute("aria-pressed", String(isLiked));
  }
  updateFavoriteButtons();
});

progressBar.addEventListener("input", () => {
  if (Number.isFinite(audio.duration)) {
    audio.currentTime = (Number(progressBar.value) / 100) * audio.duration;
  }
});

volumeControl.addEventListener("input", () => {
  audio.volume = Number(volumeControl.value);
});

searchInput.addEventListener("input", applySearch);

audio.addEventListener("timeupdate", updateProgress);
audio.addEventListener("loadedmetadata", updateProgress);
audio.addEventListener("play", updatePlayButton);
audio.addEventListener("pause", updatePlayButton);
audio.addEventListener("ended", () => {
  if (isRepeatEnabled) {
    audio.currentTime = 0;
    playSong();
  } else {
    nextSong();
  }
});

audio.volume = Number(volumeControl.value);
updatePlayButton();
