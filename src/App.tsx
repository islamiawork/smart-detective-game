import { useCallback, useEffect, useMemo, useState } from 'react';
import { GAME_ASSETS } from './constants/assets';
import { INVESTIGATION_EVIDENCE_ORDER } from './data/case01';
import {
  AnswerFeedback,
  EvidenceId,
  GameSettings,
  GameStage,
  Question,
  TeamAccusation,
  TeamId,
} from './types/game';
import {
  ALL_CATEGORIES_KEY,
  buildRoundQuestions,
  filterQuestionsByCategory,
  getCategorySummaries,
  shuffleQuestionOptions,
} from './utils/questionBank';
import { sfx } from './utils/sfx';
import {
  hydrateFromIndexedDB,
  loadLastRoundIds,
  loadMatchState,
  loadQuestions,
  loadSettings,
  restoreOfficialCulturalBank,
  saveLastRoundIds,
  saveMatchState,
  saveQuestions,
  saveSettings,
} from './utils/storage';
import { IntroStage } from './components/stages/IntroStage';
import { MainMenuStage } from './components/stages/MainMenuStage';
import { MatchSetupStage } from './components/stages/MatchSetupStage';
import { CaseBriefingStage } from './components/stages/CaseBriefingStage';
import { CrimeSceneStage } from './components/stages/CrimeSceneStage';
import { SuspectsStage } from './components/stages/SuspectsStage';
import { RulesStage } from './components/stages/RulesStage';
import { GameplayStage } from './components/stages/GameplayStage';
import { InterrogationsStage } from './components/stages/InterrogationsStage';
import { EvidenceAnalysisStage } from './components/stages/EvidenceAnalysisStage';
import { AccusationStage } from './components/stages/AccusationStage';
import { FinalRevealStage } from './components/stages/FinalRevealStage';
import { VictoryStage } from './components/stages/VictoryStage';
import { TeacherPanelStage } from './components/stages/TeacherPanelStage';
import { Case02Workspace } from './components/case02/Case02Workspace';
import { SettingsModal } from './components/SettingsModal';
import { OfflineReadinessModal } from './components/OfflineReadinessModal';

export default function App() {
  const [stage, setStage] = useState<GameStage>('INTRO');
  const [previousStage, setPreviousStage] = useState<GameStage>('MAIN_MENU');
  const [rulesMode, setRulesMode] = useState<'how-to-play' | 'pre-match'>('how-to-play');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [offlineModalOpen, setOfflineModalOpen] = useState(false);
  const [isBankLoading, setIsBankLoading] = useState<boolean>(true);

  const [questions, setQuestions] = useState<Question[]>(() => loadQuestions());
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [lastRoundIds, setLastRoundIds] = useState<string[]>(() => loadLastRoundIds());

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
  const [unlockedEvidenceIds, setUnlockedEvidenceIds] = useState<EvidenceId[]>(
    () => initialMatch?.unlockedEvidenceIds ?? []
  );
  const [redAccusation, setRedAccusation] = useState<TeamAccusation | null>(
    () => initialMatch?.redAccusation ?? null
  );
  const [blueAccusation, setBlueAccusation] = useState<TeamAccusation | null>(
    () => initialMatch?.blueAccusation ?? null
  );
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);

  // Hydrate from IndexedDB & local cultural_questions_600 JSON on startup + proactively warm cache
  useEffect(() => {
    let active = true;
    void hydrateFromIndexedDB()
      .then(({ questions: idbQ, settings: idbS, matchState: idbM, lastRoundIds: idbLastIds }) => {
        if (!active) return;
        if (idbQ && idbQ.length > 0) setQuestions(idbQ);
        if (idbS) setSettings(idbS);
        if (Array.isArray(idbLastIds)) setLastRoundIds(idbLastIds);
        if (idbM && idbM.roundQuestions.length > 0) {
          setRoundQuestions(idbM.roundQuestions);
          setCurrentIndex(idbM.currentIndex);
          setRedScore(idbM.redScore);
          setBlueScore(idbM.blueScore);
          setRedStars(idbM.redStars);
          setBlueStars(idbM.blueStars);
          setUnlockedEvidenceIds(idbM.unlockedEvidenceIds ?? []);
          setRedAccusation(idbM.redAccusation ?? null);
          setBlueAccusation(idbM.blueAccusation ?? null);
        }
      })
      .finally(() => {
        if (active) setIsBankLoading(false);
      });

    if ('serviceWorker' in navigator && navigator.onLine) {
      navigator.serviceWorker.ready
        .then((reg) => {
          reg.active?.postMessage({
            type: 'ENSURE_MEDIA_CACHED',
            urls: Object.values(GAME_ASSETS),
          });
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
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
      inProgress:
        stage === 'GAMEPLAY' ||
        stage === 'INTERROGATIONS' ||
        stage === 'EVIDENCE_ANALYSIS' ||
        stage === 'ACCUSATION',
      unlockedEvidenceIds,
      redAccusation,
      blueAccusation,
    });
  }, [
    roundQuestions,
    currentIndex,
    redScore,
    blueScore,
    redStars,
    blueStars,
    unlockedEvidenceIds,
    redAccusation,
    blueAccusation,
    stage,
  ]);

  // Sync SFX engine with settings
  useEffect(() => {
    sfx.configure(settings.soundEnabled, settings.soundVolume);
  }, [settings.soundEnabled, settings.soundVolume]);

  const categorySummaries = useMemo(() => getCategorySummaries(questions), [questions]);

  const categoryFilteredQuestions = useMemo(
    () => filterQuestionsByCategory(questions, settings.selectedCategory || ALL_CATEGORIES_KEY),
    [questions, settings.selectedCategory]
  );

  const activeQuestionPool = useMemo(() => {
    const selected = categoryFilteredQuestions.filter((q) => q.selectedForRound !== false);
    return selected.length > 0 ? selected : categoryFilteredQuestions;
  }, [categoryFilteredQuestions]);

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

  const prepareNewMatch = useCallback(
    (overridePool?: Question[], overrideCount?: number) => {
      const pool = overridePool ?? activeQuestionPool;
      const targetCount = overrideCount ?? settings.questionCount;
      const round = buildRoundQuestions(pool, targetCount, lastRoundIds);
      const nextIds = round.map((q) => q.id);

      setRoundQuestions(round);
      setLastRoundIds(nextIds);
      saveLastRoundIds(nextIds);
      setCurrentIndex(0);
      setRedScore(0);
      setBlueScore(0);
      setRedStars(0);
      setBlueStars(0);
      setUnlockedEvidenceIds([]);
      setRedAccusation(null);
      setBlueAccusation(null);
      setFeedback(null);
      return round;
    },
    [activeQuestionPool, lastRoundIds, settings.questionCount]
  );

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
      let unlockedEvidenceId: EvidenceId | null = null;

      if (isCorrect) {
        const nextEvidence = INVESTIGATION_EVIDENCE_ORDER.find(
          (id) => !unlockedEvidenceIds.includes(id)
        );
        if (nextEvidence) {
          unlockedEvidenceId = nextEvidence;
          setUnlockedEvidenceIds((prev) =>
            prev.includes(nextEvidence) ? prev : [...prev, nextEvidence]
          );
          sfx.playEvidenceUnlock();
        } else {
          sfx.playCorrect();
        }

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
        unlockedEvidenceId,
      });
    },
    [currentIndex, feedback, roundQuestions, unlockedEvidenceIds]
  );

  const handleNextQuestion = useCallback(() => {
    if (!feedback) return;
    setFeedback(null);
    if (currentIndex + 1 >= roundQuestions.length) {
      setStage('INTERROGATIONS');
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
    setUnlockedEvidenceIds([]);
    setRedAccusation(null);
    setBlueAccusation(null);
    setFeedback(null);
    if (previousStage === 'GAMEPLAY') {
      prepareNewMatch();
    }
  };

  const handleResetDefaults = async () => {
    const defaults = await restoreOfficialCulturalBank();
    setQuestions(defaults.questions);
    setSettings(defaults.settings);
    setLastRoundIds([]);
    const freshRound = buildRoundQuestions(defaults.questions, defaults.settings.questionCount, []);
    setRoundQuestions(freshRound);
    setCurrentIndex(0);
    setRedScore(0);
    setBlueScore(0);
    setRedStars(0);
    setBlueStars(0);
    setUnlockedEvidenceIds([]);
    setRedAccusation(null);
    setBlueAccusation(null);
    setFeedback(null);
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
          onPlayCase02={() => setStage('CASE_02')}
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
          totalBankCount={questions.length}
          selectedCategory={settings.selectedCategory || ALL_CATEGORIES_KEY}
          categorySummaries={categorySummaries}
          isBankLoading={isBankLoading}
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
          onUpdateSelectedCategory={(category) =>
            handleUpdateSettings({ ...settings, selectedCategory: category })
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
          onContinue={() => setStage('CRIME_SCENE')}
        />
      )}

      {stage === 'CRIME_SCENE' && (
        <CrimeSceneStage
          onBack={() => setStage('CASE_BRIEFING')}
          onContinue={() => setStage('SUSPECTS')}
        />
      )}

      {stage === 'SUSPECTS' && (
        <SuspectsStage
          onBack={() => setStage('CRIME_SCENE')}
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
          unlockedEvidenceIds={unlockedEvidenceIds}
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

      {stage === 'INTERROGATIONS' && (
        <InterrogationsStage
          onExitToMenu={() => setStage('MAIN_MENU')}
          onContinue={() => setStage('EVIDENCE_ANALYSIS')}
        />
      )}

      {stage === 'EVIDENCE_ANALYSIS' && (
        <EvidenceAnalysisStage
          unlockedEvidenceIds={unlockedEvidenceIds}
          onUnlockEvidence={(id) =>
            setUnlockedEvidenceIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
          }
          onUnlockAllInvestigation={() =>
            setUnlockedEvidenceIds([...INVESTIGATION_EVIDENCE_ORDER])
          }
          onBack={() => setStage('INTERROGATIONS')}
          onContinue={() => setStage('ACCUSATION')}
        />
      )}

      {stage === 'ACCUSATION' && (
        <AccusationStage
          redTeamName={settings.redTeamName}
          blueTeamName={settings.blueTeamName}
          redAccusation={redAccusation}
          blueAccusation={blueAccusation}
          onSetAccusation={(team, accusation) => {
            if (team === 'red') setRedAccusation(accusation);
            else setBlueAccusation(accusation);
          }}
          onBack={() => setStage('EVIDENCE_ANALYSIS')}
          onRevealTruth={() => setStage('FINAL_REVEAL')}
        />
      )}

      {stage === 'FINAL_REVEAL' && (
        <FinalRevealStage
          redTeamName={settings.redTeamName}
          blueTeamName={settings.blueTeamName}
          redAccusation={redAccusation}
          blueAccusation={blueAccusation}
          onContinueToResults={() => setStage('VICTORY')}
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
          redAccusation={redAccusation}
          blueAccusation={blueAccusation}
          onPlayAgain={() => {
            prepareNewMatch();
            setStage('CRIME_SCENE');
          }}
          onBackToMenu={() => setStage('MAIN_MENU')}
        />
      )}

      {stage === 'TEACHER_PANEL' && (
        <TeacherPanelStage
          questions={questions}
          settings={settings}
          categorySummaries={categorySummaries}
          currentRedScore={redScore}
          currentBlueScore={blueScore}
          isBankLoading={isBankLoading}
          onUpdateQuestions={handleUpdateQuestions}
          onUpdateSettings={handleUpdateSettings}
          onResetScores={handleResetScores}
          onResetDefaults={handleResetDefaults}
          onBack={() => {
            if (previousStage === 'GAMEPLAY') {
              const byId = new Map(questions.map((q) => [q.id, q]));
              const pool = filterQuestionsByCategory(
                questions,
                settings.selectedCategory || ALL_CATEGORIES_KEY
              );
              const selectedPool = pool.filter((q) => q.selectedForRound !== false);
              const usable = selectedPool.length > 0 ? selectedPool : pool;
              const targetCount = Math.min(Math.max(1, settings.questionCount), usable.length);

              if (roundQuestions.length === 0) {
                prepareNewMatch(usable, targetCount);
              } else {
                // Keep already-answered progress; refresh modified question texts/options cleanly without duplicates
                const refreshed = roundQuestions
                  .map((rq) => {
                    const latest = byId.get(rq.id);
                    if (!latest) return null;
                    if (latest.question === rq.question && latest.options.length === rq.options.length) {
                      return rq;
                    }
                    return shuffleQuestionOptions(latest);
                  })
                  .filter((q): q is Question => q !== null);

                if (refreshed.length < targetCount) {
                  const existingIds = new Set(refreshed.map((q) => q.id));
                  const extraNeeded = targetCount - refreshed.length;
                  const extras = buildRoundQuestions(
                    usable.filter((q) => !existingIds.has(q.id)),
                    extraNeeded,
                    lastRoundIds
                  );
                  setRoundQuestions([...refreshed, ...extras]);
                } else {
                  setRoundQuestions(refreshed.slice(0, targetCount));
                }

                if (currentIndex >= targetCount) {
                  setCurrentIndex(0);
                  setFeedback(null);
                }
              }
            }
            setStage(previousStage);
          }}
        />
      )}

      {stage === 'CASE_02' && (
        <Case02Workspace
          defaultRedTeamName={settings.redTeamName}
          defaultBlueTeamName={settings.blueTeamName}
          questionPool={activeQuestionPool}
          soundEnabled={settings.soundEnabled}
          soundVolume={settings.soundVolume}
          onToggleSound={() => {
            const nextEnabled = !settings.soundEnabled;
            handleUpdateSettings({ ...settings, soundEnabled: nextEnabled });
            sfx.configure(nextEnabled, settings.soundVolume);
            if (nextEnabled) sfx.playClick();
          }}
          onExitToMenu={() => setStage('MAIN_MENU')}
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
