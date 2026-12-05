import { useCallback, useEffect, useMemo, useState } from 'react';
import { GAME_ASSETS } from './constants/assets';
import { AnswerFeedback, GameSettings, GameStage, Question, TeamId } from './types/game';
import { sfx } from './utils/sfx';
import {
  hydrateFromIndexedDB,
  loadMatchState,
  loadQuestions,
  loadSettings,
  resetAllStorage,
  saveMatchState,
  saveQuestions,
  saveSettings,
} from './utils/storage';
import { IntroStage } from './components/stages/IntroStage';
import { MainMenuStage } from './components/stages/MainMenuStage';
import { MatchSetupStage } from './components/stages/MatchSetupStage';
import { CaseBriefingStage } from './components/stages/CaseBriefingStage';
import { RulesStage } from './components/stages/RulesStage';
import { GameplayStage } from './components/stages/GameplayStage';
import { VictoryStage } from './components/stages/VictoryStage';
import { TeacherPanelStage } from './components/stages/TeacherPanelStage';
import { SettingsModal } from './components/SettingsModal';
import { OfflineReadinessModal } from './components/OfflineReadinessModal';

export default function App() {
  const [stage, setStage] = useState<GameStage>('INTRO');
  const [previousStage, setPreviousStage] = useState<GameStage>('MAIN_MENU');
  const [rulesMode, setRulesMode] = useState<'how-to-play' | 'pre-match'>('how-to-play');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [offlineModalOpen, setOfflineModalOpen] = useState(false);

  const [questions, setQuestions] = useState<Question[]>(() => loadQuestions());
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());

  // Active Match State (persisted to IndexedDB + localStorage)
  const initialMatch = useMemo(() => loadMatchState(), []);
  const [roundQuestions, setRoundQuestions] = useState<Question[]>(
    () => initialMatch?.roundQuestions ?? []
  );
  const [currentIndex, setCurrentIndex] = useState(() => initialMatch?.currentIndex ?? 0);
  const [redScore, setRedScore] = useState(() => initialMatch?.redScore ?? 0);
  const [blueScore, setBlueScore] = useState(() => initialMatch?.blueScore ?? 0);
  const [redStars, setRedStars] = useState(() => initialMatch?.redStars ?? 0);
  const [blueStars, setBlueStars] = useState(() => initialMatch?.blueStars ?? 0);
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);

  // Hydrate from IndexedDB on startup & proactively warm media cache
  useEffect(() => {
    void hydrateFromIndexedDB().then(({ questions: idbQ, settings: idbS, matchState: idbM }) => {
      if (idbQ && idbQ.length > 0) setQuestions(idbQ);
      if (idbS) setSettings(idbS);
      if (idbM && idbM.roundQuestions.length > 0) {
        setRoundQuestions(idbM.roundQuestions);
        setCurrentIndex(idbM.currentIndex);
        setRedScore(idbM.redScore);
        setBlueScore(idbM.blueScore);
        setRedStars(idbM.redStars);
        setBlueStars(idbM.blueStars);
      }
    });

    if ('serviceWorker' in navigator && navigator.onLine) {
      navigator.serviceWorker.ready
        .then((reg) => {
          reg.active?.postMessage({
            type: 'ENSURE_MEDIA_CACHED',
            urls: [
              GAME_ASSETS.introVideo,
              GAME_ASSETS.heroCover,
              GAME_ASSETS.leadDetective,
              GAME_ASSETS.assistant,
              GAME_ASSETS.suspect,
              GAME_ASSETS.redTeam,
              GAME_ASSETS.blueTeam,
            ],
          });
        })
        .catch(() => {});
    }
  }, []);

  // Persist active match progress to IndexedDB
  useEffect(() => {
    saveMatchState({
      roundQuestions,
      currentIndex,
      redScore,
      blueScore,
      redStars,
      blueStars,
      inProgress: stage === 'GAMEPLAY',
    });
  }, [roundQuestions, currentIndex, redScore, blueScore, redStars, blueStars, stage]);

  // Sync SFX engine with settings
  useEffect(() => {
    sfx.configure(settings.soundEnabled, settings.soundVolume);
  }, [settings.soundEnabled, settings.soundVolume]);

  const activeQuestionPool = useMemo(() => {
    const selected = questions.filter((q) => q.selectedForRound !== false);
    return selected.length > 0 ? selected : questions;
  }, [questions]);

  const effectiveQuestionCount = useMemo(() => {
    if (activeQuestionPool.length === 0) return 0;
    return Math.min(Math.max(1, settings.questionCount), activeQuestionPool.length);
  }, [activeQuestionPool.length, settings.questionCount]);

  // Alternating turn: Question 0 -> Red, Question 1 -> Blue, ...
  const currentTurn: TeamId = currentIndex % 2 === 0 ? 'red' : 'blue';

  const handleUpdateQuestions = (next: Question[]) => {
    setQuestions(next);
    saveQuestions(next);
  };

  const handleUpdateSettings = (next: GameSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const prepareNewMatch = useCallback(() => {
    const count = Math.min(Math.max(1, settings.questionCount), activeQuestionPool.length);
    const slice = activeQuestionPool.slice(0, count);
    setRoundQuestions(slice);
    setCurrentIndex(0);
    setRedScore(0);
    setBlueScore(0);
    setRedStars(0);
    setBlueStars(0);
    setFeedback(null);
  }, [activeQuestionPool, settings.questionCount]);

  const handleStartMissionFlow = () => {
    prepareNewMatch();
    setStage('CASE_BRIEFING');
  };

  const handleSelectAnswer = useCallback(
    (optionIndex: number) => {
      if (feedback) return;
      const currentQ = roundQuestions[currentIndex];
      if (!currentQ) return;

      const isCorrect = optionIndex === currentQ.correctIndex;
      const team: TeamId = currentIndex % 2 === 0 ? 'red' : 'blue';

      if (isCorrect) {
        sfx.playCorrect();
        if (team === 'red') {
          setRedScore((s) => s + 1);
          setRedStars((st) => st + 1);
        } else {
          setBlueScore((s) => s + 1);
          setBlueStars((st) => st + 1);
        }
      } else {
        sfx.playWrong();
      }

      setFeedback({
        selectedIndex: optionIndex,
        isCorrect,
        team,
        correctIndex: currentQ.correctIndex,
      });
    },
    [currentIndex, feedback, roundQuestions]
  );

  const handleNextQuestion = useCallback(() => {
    if (!feedback) return;
    setFeedback(null);
    if (currentIndex + 1 >= roundQuestions.length) {
      setStage('VICTORY');
    } else {
      setCurrentIndex((idx) => idx + 1);
    }
  }, [currentIndex, feedback, roundQuestions.length]);

  const openTeacherPanelFrom = (from: GameStage) => {
    setPreviousStage(from);
    setStage('TEACHER_PANEL');
  };

  const handleResetScores = () => {
    setCurrentIndex(0);
    setRedScore(0);
    setBlueScore(0);
    setRedStars(0);
    setBlueStars(0);
    setFeedback(null);
    if (previousStage === 'GAMEPLAY') {
      prepareNewMatch();
    }
  };

  const handleResetDefaults = () => {
    const defaults = resetAllStorage();
    setQuestions(defaults.questions);
    setSettings(defaults.settings);
    handleResetScores();
  };

  return (
    <div className="min-h-screen w-full bg-[#10172A] text-white" dir="rtl">
      {stage === 'INTRO' && (
        <IntroStage
          videoSrc={GAME_ASSETS.introVideo}
          onFinish={() => setStage('MAIN_MENU')}
        />
      )}

      {stage === 'MAIN_MENU' && (
        <MainMenuStage
          redTeamName={settings.redTeamName}
          blueTeamName={settings.blueTeamName}
          onPlayGame={() => setStage('MATCH_SETUP')}
          onHowToPlay={() => {
            setRulesMode('how-to-play');
            setStage('RULES');
          }}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenTeacherPanel={() => openTeacherPanelFrom('MAIN_MENU')}
          onOpenOfflineStatus={() => setOfflineModalOpen(true)}
          onReplayIntro={() => setStage('INTRO')}
        />
      )}

      {stage === 'MATCH_SETUP' && (
        <MatchSetupStage
          redTeamName={settings.redTeamName}
          blueTeamName={settings.blueTeamName}
          questionCount={effectiveQuestionCount}
          availableQuestionCount={activeQuestionPool.length}
          missionTitle={settings.missionTitle}
          onUpdateRedName={(name) =>
            handleUpdateSettings({ ...settings, redTeamName: name })
          }
          onUpdateBlueName={(name) =>
            handleUpdateSettings({ ...settings, blueTeamName: name })
          }
          onUpdateQuestionCount={(count) =>
            handleUpdateSettings({ ...settings, questionCount: count })
          }
          onStartMission={handleStartMissionFlow}
          onBackToMenu={() => setStage('MAIN_MENU')}
          onOpenTeacherPanel={() => openTeacherPanelFrom('MATCH_SETUP')}
        />
      )}

      {stage === 'CASE_BRIEFING' && (
        <CaseBriefingStage
          missionTitle={settings.missionTitle}
          caseStory={settings.caseStory}
          questionCount={roundQuestions.length || effectiveQuestionCount}
          onContinue={() => {
            setRulesMode('pre-match');
            setStage('RULES');
          }}
        />
      )}

      {stage === 'RULES' && (
        <RulesStage
          questionCount={roundQuestions.length || effectiveQuestionCount}
          mode={rulesMode}
          onContinue={() => {
            if (rulesMode === 'pre-match') {
              if (roundQuestions.length === 0) {
                prepareNewMatch();
              }
              setStage('GAMEPLAY');
            } else {
              setStage('MAIN_MENU');
            }
          }}
        />
      )}

      {stage === 'GAMEPLAY' && (
        <GameplayStage
          missionTitle={settings.missionTitle}
          questions={roundQuestions}
          currentIndex={currentIndex}
          currentTurn={currentTurn}
          redTeamName={settings.redTeamName}
          blueTeamName={settings.blueTeamName}
          redScore={redScore}
          blueScore={blueScore}
          redStars={redStars}
          blueStars={blueStars}
          feedback={feedback}
          autoAdvanceSeconds={settings.autoAdvanceSeconds}
          soundEnabled={settings.soundEnabled}
          onSelectAnswer={handleSelectAnswer}
          onNextQuestion={handleNextQuestion}
          onToggleSound={() => {
            const nextEnabled = !settings.soundEnabled;
            handleUpdateSettings({ ...settings, soundEnabled: nextEnabled });
            sfx.configure(nextEnabled, settings.soundVolume);
            if (nextEnabled) sfx.playClick();
          }}
          onOpenTeacherPanel={() => openTeacherPanelFrom('GAMEPLAY')}
          onExitToMenu={() => setStage('MAIN_MENU')}
        />
      )}

      {stage === 'VICTORY' && (
        <VictoryStage
          missionTitle={settings.missionTitle}
          redTeamName={settings.redTeamName}
          blueTeamName={settings.blueTeamName}
          redScore={redScore}
          blueScore={blueScore}
          redStars={redStars}
          blueStars={blueStars}
          onPlayAgain={() => {
            prepareNewMatch();
            setStage('GAMEPLAY');
          }}
          onBackToMenu={() => setStage('MAIN_MENU')}
        />
      )}

      {stage === 'TEACHER_PANEL' && (
        <TeacherPanelStage
          questions={questions}
          settings={settings}
          currentRedScore={redScore}
          currentBlueScore={blueScore}
          onUpdateQuestions={handleUpdateQuestions}
          onUpdateSettings={handleUpdateSettings}
          onResetScores={handleResetScores}
          onResetDefaults={handleResetDefaults}
          onBack={() => {
            if (previousStage === 'GAMEPLAY') {
              // Refresh active round slice if teacher edited questions during a game
              const pool = questions.filter((q) => q.selectedForRound !== false);
              const usable = pool.length > 0 ? pool : questions;
              const count = Math.min(Math.max(1, settings.questionCount), usable.length);
              setRoundQuestions(usable.slice(0, count));
              if (currentIndex >= count) {
                setCurrentIndex(0);
                setFeedback(null);
              }
            }
            setStage(previousStage);
          }}
        />
      )}

      <SettingsModal
        isOpen={settingsOpen}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onReplayIntro={() => setStage('INTRO')}
        onOpenTeacherPanel={() => openTeacherPanelFrom(stage)}
        onOpenOfflineStatus={() => setOfflineModalOpen(true)}
        onClose={() => setSettingsOpen(false)}
      />

      <OfflineReadinessModal
        isOpen={offlineModalOpen}
        onClose={() => setOfflineModalOpen(false)}
      />
    </div>
  );
}
