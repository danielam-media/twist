// Fade the scene in once the art has loaded
const scene = document.querySelector('.scene');
addEventListener('load', () => scene.classList.add('ready'));

// Escape key returns to the main menu
addEventListener('keydown', e => {
  if (e.key === 'Escape') location.href = 'index.html';
});

// GAMEPLAY: add movement, puzzles and combat here
