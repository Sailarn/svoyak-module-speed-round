// Самий Умний (docs/14-module-catalogue.md §1): the show's intro, then the player — the picker,
// or whoever the cell's question type gave it to — answers as many of the set's questions as
// they can before one timer runs out, to the show's music. The host reads each one and marks it; a pass costs nothing.
// When the time is up the clock stays at 0 and the music plays on to its end: the question on
// screen still gets its answer, and the set ends once the host has marked it, as on the show.
// Right answers × the cell's price. A right answer rings the show's own sound over the music; a
// wrong one or a pass is silent — the game's verdict sounds are off for the set.
//
// The stages: the intro clip (the host may skip it), the start screen with the full
// time and no question, and — on the host's «Далі» — the set itself, its last answer after the
// time is up, then its list.
//
// The module paints the stage only: the question, the set's timer, the list at the end — the
// same on every screen. The answer field, «Пас», the host's ✓ / ✗ and «Далі», and the answer
// for the host to go by, are the game's own, switched on here with game.controls and heard
// with game.onControl.
//
// The host's copy is the brain: it alone has the questions, keeps the state, and shows each
// screen what it may see. Everyone else draws the view the brain showed them.

const screen = document.getElementById('screen');
const GLYPHS = { right: '✓', wrong: '✗', pass: '—', left: '·' };

/** The words on the stage, in the game's language. */
const TEXT = {
  uk: {
    title: 'Самий Умний',
    count: (total) => `Питань: ${total}`,
    result: (name, right, total, points) => `${name}: ${right} з ${total} · +${points}`,
  },
  ru: {
    title: 'Самый Умный',
    count: (total) => `Вопросов: ${total}`,
    result: (name, right, total, points) => `${name}: ${right} из ${total} · +${points}`,
  },
  en: {
    title: 'The Smartest',
    count: (total) => `Questions: ${total}`,
    result: (name, right, total, points) => `${name}: ${right} of ${total} · +${points}`,
  },
};

/** A small builder: an element, its class, its text, its children. */
function element(tag, { className, text } = {}, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  for (const child of children) if (child) node.append(child);
  return node;
}

/** The time left on the set, drawn from the game's own clock — the whole of it until the
 *  set starts, and 0 once it is up. */
function timerLine(game, fullSeconds, timeUp) {
  const timer = game.timer.get('set');
  const left = timer ? Math.ceil(timer.remainingMs / 1000) : fullSeconds;
  const seconds = timeUp ? 0 : left;
  return element('div', { className: 'sv-timer timer', text: `${seconds}` });
}

svoyak.ready().then((game) => {
  const questions = game.content?.questions ?? [];
  const settings = { seconds: 60, ...game.settings };
  const text = TEXT[game.language] ?? TEXT.en;

  // The brain's state: where the set stands. Saved with every change, so a reload resumes.
  const resumed = game.saved !== undefined;
  let state = game.saved ?? {
    stage: 'video',
    player: game.picker,
    index: 0,
    marks: [],
  };

  const nameOf = (seat) => game.players.find((player) => player.seat === seat)?.name ?? '';
  const rightCount = () => state.marks.filter((mark) => mark === 'right').length;
  /** Whether a question is up for an answer: during the set, and its last one after the time. */
  const answering = () => state.stage === 'playing' || state.stage === 'last';

  /** What each screen may see right now — the answer only on the host's. */
  function views() {
    const current = questions[state.index];
    const shared = {
      stage: state.stage,
      playerName: nameOf(state.player),
      index: state.index,
      total: questions.length,
      text: answering() ? current?.text : undefined,
    };
    if (state.stage === 'done') {
      shared.list = questions.map((question, index) => ({
        text: question.text,
        answer: question.answer,
        mark: state.marks[index] ?? 'left',
      }));
      shared.right = rightCount();
      shared.points = shared.right * game.price;
    }
    return { all: shared, host: shared };
  }

  /** The game's controls for this moment of the set — its verdict sounds always off: the set
   *  rings its own. */
  function controls() {
    return { verdictSound: false, ...stageControls() };
  }

  function stageControls() {
    const seat = String(state.player);
    if (state.stage === 'video') return { host: ['next'] };
    if (state.stage === 'ready') return { answering: state.player, host: ['next'] };
    if (answering()) {
      return {
        answering: state.player,
        hostAnswer: questions[state.index]?.answer ?? null,
        host: ['verdict'],
        seats: { [seat]: ['answer', 'pass'] },
      };
    }
    return {};
  }

  function commit() {
    const shown = views();
    game.save(state);
    game.show(shown);
    game.controls(controls());
    draw(shown.host);
  }

  function next(mark) {
    const wasLast = state.stage === 'last';
    state = { ...state, marks: [...state.marks, mark], index: state.index + 1 };
    if (wasLast || state.index >= questions.length) end();
    else commit();
  }

  /** The time is up: the clock stays at 0, the music plays on, and the question on screen
   *  waits for its answer and the host's mark. */
  function timeUp() {
    state = { ...state, stage: 'last' };
    commit();
  }

  function end() {
    game.timer.stop('set');
    game.media.stop();
    state = { ...state, stage: 'done' };
    commit();
    const right = rightCount();
    const scores =
      state.player === null
        ? []
        : [
            {
              seat: state.player,
              delta: right * game.price,
              note: `${right} / ${questions.length}`,
            },
          ];
    game.finish({ scores, summary: `${nameOf(state.player)}: ${right} / ${questions.length}` });
  }

  /** The intro is over — played out or skipped: the start screen. */
  function afterVideo() {
    if (state.stage !== 'video') return;
    game.media.stop();
    state = { ...state, stage: 'ready' };
    commit();
  }

  function startSet() {
    state = { ...state, stage: 'playing' };
    game.timer.start('set', settings.seconds * 1000);
    // Once through, never looped: past the time it plays on under the last answer.
    game.media.play('music');
    commit();
  }

  /** What each of the game's controls does, at the stage it is on for. */
  const onControl = {
    // The host's «Далі»: skips the intro, or starts the set.
    next: () => {
      if (state.stage === 'video') afterVideo();
      else if (state.stage === 'ready') startSet();
    },
    right: () => {
      if (!answering()) return;
      game.media.cue?.('right'); // an older game has no cue: the set goes on, silent
      next('right');
    },
    wrong: () => answering() && next('wrong'),
    pass: (from) => answering() && from.seat === state.player && next('pass'),
    // What the player typed shows in the host's panel by the game itself; the host judges it.
    answer: () => {},
  };

  function drawVideo() {
    return [element('div', { className: 'title', text: text.title })];
  }

  function drawReady(view) {
    return [
      element('div', { className: 'title', text: text.title }),
      timerLine(game, settings.seconds),
      element('div', { className: 'question', text: view.playerName }),
      element('div', { className: 'note', text: text.count(view.total) }),
    ];
  }

  function drawPlaying(view) {
    return [
      timerLine(game, settings.seconds, view.stage === 'last'),
      element('div', { className: 'note', text: `${view.index + 1} / ${view.total}` }),
      element('div', { className: 'question', text: view.text ?? '' }),
    ];
  }

  function drawDone(view) {
    const items = (view.list ?? []).map((item) =>
      element('li', { text: `${GLYPHS[item.mark]} ${item.text} — ${item.answer}` }),
    );
    return [
      element('div', {
        className: 'question',
        text: text.result(view.playerName, view.right, view.total, view.points),
      }),
      element('ul', { className: 'list' }, ...items),
    ];
  }

  const STAGES = {
    video: drawVideo,
    ready: drawReady,
    playing: drawPlaying,
    last: drawPlaying,
    done: drawDone,
  };

  /** The stage this screen last drew, for the timer between views. */
  let shownStage = null;

  /** One screen, drawn from its view. */
  function draw(view) {
    if (!view) return;
    shownStage = view.stage;
    screen.replaceChildren(...STAGES[view.stage](view).filter(Boolean));
  }

  if (game.me.brain) {
    game.onControl((from, control, value) => onControl[control]?.(from, value));
    game.onTimer((name) => {
      if (name === 'set' && state.stage === 'playing') timeUp();
    });
    game.onEndRequested(() => {
      if (state.stage !== 'done') end();
    });
    game.media.onEnd(afterVideo);
    commit();
    // A brain reloaded mid-intro leaves the clip where it is; only a fresh start plays it.
    if (!resumed) game.media.play('intro');
  } else {
    game.onView(draw);
  }

  // Redraws the timer between views, from the game's clock.
  setInterval(() => {
    const line = screen.querySelector('.timer');
    if (line) line.replaceWith(timerLine(game, settings.seconds, shownStage === 'last'));
  }, 250);
});
