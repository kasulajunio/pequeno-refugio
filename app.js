'use strict';

const scenes = {
  lago: {
    kicker: 'VOCÊ CHEGOU AO LAGO',
    title: 'A água não está atrasada.',
    copy: 'Ela só devolve o céu do jeito que ele veio: um pouco nublado, ainda bonito. Sente aí na margem imaginária. Os peixes não vão cobrar atualização.'
  },
  bosque: {
    kicker: 'VOCÊ ENTROU NO BOSQUE',
    title: 'Aqui até o silêncio tem sombra.',
    copy: 'As folhas conversam baixinho e ninguém precisa entender tudo. Escolha uma árvore imaginária para encostar — ela não vai perguntar como foi seu dia.'
  },
  campo: {
    kicker: 'VOCÊ CHEGOU AO CAMPO',
    title: 'O vento não trouxe uma lista.',
    copy: 'Só passou por aqui, bagunçou a grama e seguiu. Pode fazer igual por um instante: solta o que não precisa carregar agora.'
  }
};

const surprises = [
  'Bilhete do lugar: até a samambaia tem dias de só ficar ali.',
  'Uma nuvem passou e deixou um espacinho no céu. É seu, se quiser.',
  'Curiosidade inventada com carinho: hoje a pedra mais perto está de folga.',
  'Permissão oficial do refúgio: não transformar este minuto em tarefa.',
  'Um passarinho acabou de cantar uma nota. Não pediu avaliação.'
];
let lastSurprise = -1;

const sceneButtons = [...document.querySelectorAll('[data-scene]')];
const detailKicker = document.getElementById('detail-kicker');
const detailTitle = document.getElementById('detail-title');
const detailCopy = document.getElementById('detail-copy');
const revealButton = document.getElementById('reveal-note');
const hiddenNote = document.getElementById('hidden-note');

sceneButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const scene = scenes[button.dataset.scene];
    if (!scene) return;

    sceneButtons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle('is-active', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    detailKicker.textContent = scene.kicker;
    detailTitle.textContent = scene.title;
    detailCopy.textContent = scene.copy;
    hiddenNote.hidden = true;
    revealButton.setAttribute('aria-expanded', 'false');
    revealButton.querySelector('span').textContent = '＋';
  });
});

revealButton.addEventListener('click', () => {
  const willOpen = hiddenNote.hidden;
  hiddenNote.hidden = !willOpen;
  revealButton.setAttribute('aria-expanded', String(willOpen));
  revealButton.querySelector('span').textContent = willOpen ? '−' : '＋';
});

document.getElementById('surprise-button').addEventListener('click', () => {
  const result = document.getElementById('surprise-result');
  let next = Math.floor(Math.random() * surprises.length);
  if (surprises.length > 1 && next === lastSurprise) next = (next + 1) % surprises.length;
  lastSurprise = next;
  result.textContent = surprises[next];
  result.hidden = false;
});

const breathToggle = document.getElementById('breath-toggle');
const breathArt = document.getElementById('breath-art');
const breathStatus = document.getElementById('breath-status');
breathToggle.addEventListener('click', () => {
  const active = breathToggle.getAttribute('aria-pressed') !== 'true';
  breathToggle.setAttribute('aria-pressed', String(active));
  breathArt.classList.toggle('is-breathing', active);
  breathToggle.firstChild.textContent = active ? 'Encerrar a pausa ' : 'Começar a pausa ';
  breathStatus.textContent = active ? 'Inspira, descansa e solta — no seu ritmo.' : 'O ritmo é seu.';
});

async function copyShareLink() {
  const text = `${document.title} — um cantinho para respirar`;
  const url = window.location.href;
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(url);
    return 'Link copiado. Pode levar este cantinho com você.';
  }
  const field = document.createElement('textarea');
  field.value = url;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();
  const copied = document.execCommand('copy');
  field.remove();
  if (!copied) throw new Error('Não foi possível copiar o link neste navegador.');
  return 'Link copiado. Pode levar este cantinho com você.';
}

document.getElementById('share-button').addEventListener('click', async () => {
  const status = document.getElementById('share-status');
  const shareData = { title: document.title, text: 'Uma pequena pausa no Pequeno Refúgio.', url: window.location.href };
  status.textContent = '';
  if (navigator.share) {
    try {
      await navigator.share(shareData);
      status.textContent = 'Pronto: o compartilhamento foi aberto.';
      return;
    } catch (error) {
      if (error && error.name === 'AbortError') {
        status.textContent = 'Tudo bem — fica só entre você e o refúgio.';
        return;
      }
    }
  }
  try {
    status.textContent = await copyShareLink();
  } catch (error) {
    status.textContent = error.message || 'Não deu para copiar automaticamente. Você pode copiar o endereço da página.';
  }
});
