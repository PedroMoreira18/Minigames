
import { useState } from "react";
import "./RankingGame.css";

function normalizeAnswer(value) {
  return value.trim().toLocaleLowerCase("pt-BR").replace(/\s+/g, " ");
}

function generateNotes(quantity) {
  const numbers = Array.from({ length: 100 }, (_, index) => index + 1);

  for (let i = numbers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
  }

  return numbers.slice(0, quantity);
}

export default function RankingGame() {
  const [players, setPlayers] = useState(["", "", ""]);
  const [roundPlayers, setRoundPlayers] = useState([]);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [phase, setPhase] = useState("setup");
  const [showNote, setShowNote] = useState(false);
  const [answer, setAnswer] = useState("");
  const [ranking, setRanking] = useState([]);
  const [error, setError] = useState("");

  const updatePlayer = (index, value) => {
    setPlayers((previous) =>
      previous.map((player, i) => (i === index ? value : player))
    );
  };

  const changePlayerCount = (count) => {
    setPlayers((previous) =>
      Array.from({ length: count }, (_, index) => previous[index] || "")
    );
  };

  const startGame = () => {
    const cleanPlayers = players.map((player) => player.trim());

    if (cleanPlayers.some((player) => !player)) {
      setError("Preencha o nome de todos os jogadores.");
      return;
    }

    const duplicatedNames = cleanPlayers.some(
      (player, index) =>
        cleanPlayers.findIndex(
          (name) => name.toLocaleLowerCase("pt-BR") === player.toLocaleLowerCase("pt-BR")
        ) !== index
    );

    if (duplicatedNames) {
      setError("Não pode haver jogadores com nomes repetidos.");
      return;
    }

    const notes = generateNotes(cleanPlayers.length);

    const preparedPlayers = cleanPlayers.map((name, index) => ({
      id: index,
      name,
      note: notes[index],
      answer: ""
    }));

    setRoundPlayers(preparedPlayers);
    setCurrentPlayer(0);
    setRanking([]);
    setAnswer("");
    setError("");
    setPhase("reveal");
  };

  const saveAnswer = () => {
    const cleanAnswer = answer.trim();

    if (!cleanAnswer) {
      setError("Digite sua resposta antes de continuar.");
      return;
    }

    const alreadyUsed = roundPlayers.some(
      (player, index) =>
        index !== currentPlayer &&
        player.answer &&
        normalizeAnswer(player.answer) === normalizeAnswer(cleanAnswer)
    );

    if (alreadyUsed) {
      setError("Essa resposta já foi utilizada. Escolha outra.");
      return;
    }

    const updatedPlayers = roundPlayers.map((player, index) =>
      index === currentPlayer
        ? { ...player, answer: cleanAnswer }
        : player
    );

    setRoundPlayers(updatedPlayers);
    setAnswer("");
    setError("");
    setShowNote(false);

    if (currentPlayer + 1 < roundPlayers.length) {
      setCurrentPlayer((previous) => previous + 1);
    } else {
      setRanking(
        updatedPlayers.map((player) => ({
          id: player.id,
          name: player.name,
          answer: player.answer,
          note: player.note
        }))
      );
      setPhase("ranking");
    }
  };

  const moveItem = (index, direction) => {
    const destination = index + direction;

    if (destination < 0 || destination >= ranking.length) {
      return;
    }

    setRanking((previous) => {
      const updated = [...previous];
      [updated[index], updated[destination]] = [
        updated[destination],
        updated[index]
      ];
      return updated;
    });
  };

  const revealRanking = () => {
    setPhase("result");
  };

  const idealRanking = [...roundPlayers].sort(
    (a, b) => b.note - a.note
  );

  const getIdealPosition = (id) =>
    idealRanking.findIndex((player) => player.id === id);

  const restartGame = () => {
    setPlayers(["", "", ""]);
    setRoundPlayers([]);
    setCurrentPlayer(0);
    setRanking([]);
    setAnswer("");
    setError("");
    setShowNote(false);
    setPhase("setup");
  };

  return (
    <main className="ranking-page">
      <header className="ranking-header">
        <button
          className="ranking-back"
          onClick={() => {
            if (phase === "setup") {
              window.location.href = "/";
            } else {
              restartGame();
            }
          }}
        >
          ←
        </button>
        <span className="ranking-logo">RANKING</span>
      </header>

      {phase === "setup" && (
        <section className="ranking-panel">
          <span className="ranking-eyebrow">MINIGAMES</span>
          <h1>Ranking</h1>
          <p className="ranking-description">
            Descubra a ordem certa e tente montar o ranking perfeito.
          </p>

          <label className="ranking-label">Quantidade de jogadores</label>
          <div className="ranking-counter">
            <button
              onClick={() => changePlayerCount(Math.max(3, players.length - 1))}
              disabled={players.length <= 3}
            >
              −
            </button>
            <strong>{players.length}</strong>
            <button
              onClick={() => changePlayerCount(Math.min(10, players.length + 1))}
              disabled={players.length >= 10}
            >
              +
            </button>
          </div>

          <div className="ranking-player-list">
            {players.map((player, index) => (
              <div className="ranking-input-group" key={index}>
                <label>Jogador {index + 1}</label>
                <input
                  value={player}
                  onChange={(event) => updatePlayer(index, event.target.value)}
                  placeholder={`Nome do jogador ${index + 1}`}
                  maxLength={20}
                />
              </div>
            ))}
          </div>

          {error && <p className="ranking-error">{error}</p>}

          <button className="ranking-primary" onClick={startGame}>
            Começar jogo
          </button>
        </section>
      )}

      {phase === "reveal" && (
        <section className="ranking-panel">
          <span className="ranking-eyebrow">
            JOGADOR {currentPlayer + 1} DE {roundPlayers.length}
          </span>
          <h1>É você?</h1>
          <p className="ranking-description">
            Passe o celular para <strong>{roundPlayers[currentPlayer]?.name}</strong>.
            Só essa pessoa deve olhar a tela.
          </p>

          <div className="ranking-secret-card">
            <span>SUA NOTA SECRETA</span>
            <div className="ranking-secret-number">
              {showNote ? roundPlayers[currentPlayer]?.note : "?"}
            </div>
            <button
              className="ranking-reveal-button"
              onPointerDown={() => setShowNote(true)}
              onPointerUp={() => setShowNote(false)}
              onPointerLeave={() => setShowNote(false)}
              onPointerCancel={() => setShowNote(false)}
            >
              Segure para revelar
            </button>
            <small>Solte para esconder a nota.</small>
          </div>

          <div className="ranking-answer-area">
            <label className="ranking-label">
              O que você colocaria nesse ranking?
            </label>
            <input
              value={answer}
              onChange={(event) => {
                setAnswer(event.target.value);
                setError("");
              }}
              placeholder="Digite sua resposta"
              maxLength={60}
            />
          </div>

          {error && <p className="ranking-error">{error}</p>}

          <button className="ranking-primary" onClick={saveAnswer}>
            {currentPlayer + 1 === roundPlayers.length
              ? "Finalizar respostas"
              : "Confirmar e passar"}
          </button>
        </section>
      )}

      {phase === "ranking" && (
        <section className="ranking-panel ranking-ranking-panel">
          <span className="ranking-eyebrow">ETAPA FINAL</span>
          <h1>Monte o ranking</h1>
          <p className="ranking-description">
            Organizem as respostas da melhor para a pior. O primeiro lugar
            deve ser o item com a maior nota.
          </p>

          <div className="ranking-sort-list">
            {ranking.map((item, index) => (
              <div className="ranking-sort-item" key={item.id}>
                <div className="ranking-position">{index + 1}</div>
                <div className="ranking-sort-content">
                  <strong>{item.answer}</strong>
                  <small>{item.name}</small>
                </div>
                <div className="ranking-sort-actions">
                  <button
                    onClick={() => moveItem(index, -1)}
                    disabled={index === 0}
                    aria-label="Mover para cima"
                  >
                    ↑
                  </button>
                  <button
                    onClick={() => moveItem(index, 1)}
                    disabled={index === ranking.length - 1}
                    aria-label="Mover para baixo"
                  >
                    ↓
                  </button>
                </div>
              </div>
            ))}
          </div>

          <p className="ranking-hint">
            Usem as setas para mudar a posição de cada resposta.
          </p>

          <button className="ranking-primary" onClick={revealRanking}>
            Revelar ranking
          </button>
        </section>
      )}

      {phase === "result" && (
        <section className="ranking-panel ranking-result-panel">
          <span className="ranking-eyebrow">RESULTADO</span>
          <h1>Como vocês foram?</h1>
          <p className="ranking-description">
            Compare a ordem escolhida com o ranking ideal.
          </p>

          <div className="ranking-result-section">
            <h2>Ranking de vocês</h2>
            <div className="ranking-result-list">
              {ranking.map((item, index) => {
                const correct = getIdealPosition(item.id) === index;

                return (
                  <div className="ranking-result-item" key={item.id}>
                    <div className="ranking-position">{index + 1}</div>
                    <div className="ranking-sort-content">
                      <strong>{item.answer}</strong>
                      <small>{item.name}</small>
                    </div>
                    <span
                      className={`ranking-status ${
                        correct ? "ranking-correct" : "ranking-wrong"
                      }`}
                    >
                      {correct ? "Acertaram" : "Erraram"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="ranking-result-section">
            <h2>Ranking ideal</h2>
            <div className="ranking-result-list">
              {idealRanking.map((item, index) => (
                <div className="ranking-result-item" key={item.id}>
                  <div className="ranking-position">{index + 1}</div>
                  <div className="ranking-sort-content">
                    <strong>{item.answer}</strong>
                    <small>{item.name}</small>
                  </div>
                  <span className="ranking-note">{item.note}/100</span>
                </div>
              ))}
            </div>
          </div>

          <button className="ranking-primary" onClick={restartGame}>
            Jogar novamente
          </button>
        </section>
      )}
    </main>
  );
}
