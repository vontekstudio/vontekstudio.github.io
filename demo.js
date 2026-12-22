// Demonstração do gesto. Não guarda nem envia nada.
const pilha = document.querySelector('.pilha');
const cartas = [...pilha.querySelectorAll('.carta')].reverse();
const botao = (nome) => document.querySelector('.' + nome);
const fim = botao('fim');
const botoes = botao('botoes');
const aviso = botao('aviso');
const avisoInicial = aviso.textContent;
const feitas = []; // true = apagada
let inicio = null;

const vez = () => cartas[feitas.length];
const rumo = (dx) => {
  if (Math.abs(dx) > 30) pilha.dataset.rumo = dx < 0 ? 'Apagar' : 'Guardar';
  else delete pilha.dataset.rumo;
};

function atualizar() {
  cartas.forEach((c, i) => c.classList.toggle('vez', i === feitas.length));
  const acabou = !vez();
  fim.hidden = !acabou;
  botoes.hidden = acabou;
  botao('desfazer').disabled = !feitas.length;
  if (acabou) {
    const mb = cartas.reduce((s, c, i) => s + (feitas[i] ? Number(c.dataset.mb) : 0), 0);
    const total = botao('total');
    total.textContent = mb ? mb.toFixed(1).replace('.', ',') + ' MB para liberar' : 'Você guardou tudo';
    total.focus({ preventScroll: true });
  }
}

function decidir(apagar) {
  const carta = vez();
  if (!carta) return;
  carta.style.transform = `translateX(${apagar ? -130 : 130}%) rotate(${apagar ? -18 : 18}deg)`;
  carta.classList.add('foi');
  feitas.push(apagar);
  aviso.textContent = apagar ? 'Marcada para apagar.' : 'Guardada.';
  atualizar();
}

function voltar() {
  if (!feitas.length) return;
  feitas.pop();
  vez().style.transform = '';
  vez().classList.remove('foi');
}

pilha.addEventListener('pointerdown', (e) => {
  if (e.target !== vez() || e.button) return;
  inicio = { x: e.clientX, id: e.pointerId };
  vez().setPointerCapture(e.pointerId);
  vez().classList.add('pegando');
});
pilha.addEventListener('pointermove', (e) => {
  if (!inicio || e.pointerId !== inicio.id) return;
  const dx = e.clientX - inicio.x;
  vez().style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
  rumo(dx);
});
function soltar(e) {
  if (!inicio || e.pointerId !== inicio.id) return;
  const dx = e.type === 'pointerup' ? e.clientX - inicio.x : 0;
  inicio = null;
  vez().classList.remove('pegando');
  rumo(0);
  if (Math.abs(dx) > 80) decidir(dx < 0);
  else vez().style.transform = '';
}
pilha.addEventListener('pointerup', soltar);
pilha.addEventListener('pointercancel', soltar);

botao('apagar').addEventListener('click', () => decidir(true));
botao('guardar').addEventListener('click', () => decidir(false));
botao('desfazer').addEventListener('click', () => {
  voltar();
  aviso.textContent = 'Desfeito.';
  atualizar();
});
botao('de-novo').addEventListener('click', () => {
  while (feitas.length) voltar();
  aviso.textContent = avisoInicial;
  atualizar();
  botao('apagar').focus({ preventScroll: true });
});
atualizar();
