import { useCallback, useEffect, useMemo, useState } from 'react';
import { GAME_ASSETS } from './constants/assets';
import {
  getCaseBlueprint,
  getInvestigationOrder,
} from './data/case01';
import {
  AnswerFeedback,
  EvidenceId,
  GameSettings,
  GameStage,
  MatchHistoryRecord,
  Question,
  SelectedCaseId,
  TeamAccusation,
  TeamId,
  TeamScoreBreakdown,
} from './types/game';
import {
  ALL_CATEGORIES_KEY,
  buildRoundQuestions,
  computeEarnedBadges,
  drawNextSessionQuestion,
  filterQuestionsByCategory,
  getCategorySummaries,
  resolveCompetitiveWinner,
  shuffleQuestionOptions,
} from './utils/questionBank';
import { sfx } from './utils/sfx';
import {
  createEmptyBreakdown,
  hydrateFromIndexedDB,
  loadLastRoundIds,
  loadMatchHistory,
  loadMatchState,
  loadQuestions,
  loadSessionUsedIds,
  loadSettings,
  restoreOfficialCulturalBank,
  saveLastRoundIds,
  saveMatchHistory,
  saveMatchState,
  saveQuestions,
  saveSessionUsedIds,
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
import { TeamsAndResultsStage } from './components/stages/TeamsAndResultsStage';
import { SettingsModal } from './components/SettingsModal';
import { OfflineReadinessModal } from './components/OfflineReadinessModal';

export default function App() {
  const [stage, setStage] = useState<GameStage>('INTRO');
  const [previousStage, setPreviousStage] = useState<GameStage>('MAIN_MENU');
  // Active Match State (persisted to IndexedDB + localStorage)
  const initialMatch = useMemo(() => loadMatchState(), []);
  const [selectedCase, setSelectedCase] = useState<SelectedCaseId>(
    () => initialMatch?.selectedCase ?? 'case01'
  );
  const [rulesMode, setRulesMode] = useState<'how-to-play' | 'pre-match'>('how-to-play');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [offlineModalOpen, setOfflineModalOpen] = useState(false);
  const [isBankLoading, setIsBankLoading] = useState<boolean>(true);

  const [questions, setQuestions] = useState<Question[]>(() => loadQuestions());
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [lastRoundIds, setLastRoundIds] = useState<string[]>(() => loadLastRoundIds());
  const [sessionUsedIds, setSessionUsedIds] = useState<string[]>(() => loadSessionUsedIds());
  const [matchHistory, setMatchHistory] = useState<MatchHistoryRecord[]>(() => loadMatchHistory());

  const [roundQuestions, setRoundQuestions] = useState<Question[]>(
    () => initialMatch?.roundQuestions ?? []
  );
  const [currentIndex, setCurrentIndex] = useState(() => initialMatch?.currentIndex ?? 0);
  const [currentTurn, setCurrentTurn] = useState<TeamId>(
    () => initialMatch?.currentTurn ?? 'red'
  );
  const [redScore, setRedScore] = useState(() => initialMatch?.redScore ?? 0);
  const [blueScore, setBlueScore] = useState(() => initialMatch?.blueScore ?? 0);
  const [redStars, setRedStars] = useState(() => initialMatch?.redStars ?? 0);
  const [blueStars, setBlueStars] = useState(() => initialMatch?.blueStars ?? 0);
  const [redBreakdown, setRedBreakdown] = useState<TeamScoreBreakdown>(
    () => initialMatch?.redBreakdown ?? createEmptyBreakdown()
  );
  const [blueBreakdown, setBlueBreakdown] = useState<TeamScoreBreakdown>(
    () => initialMatch?.blueBreakdown ?? createEmptyBreakdown()
  );
  const [unlockedEvidenceIds, setUnlockedEvidenceIds] = useState<EvidenceId[]>(
    () => initialMatch?.unlockedEvidenceIds ?? []
  );
  const [redAccusation, setRedAccusation] = useState<TeamAccusation | null>(
    () => initialMatch?.redAccusation ?? null
  );
  const [blueAccusation, setBlueAccusation] = useState<TeamAccusation | null>(
    () => initialMatch?.blueAccusation ?? null
  );
  const [culpritBonusAwarded, setCulpritBonusAwarded] = useState<boolean>(
    () => initialMatch?.culpritBonusAwarded ?? false
  );
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);

  // Hydrate from IndexedDB & local cultural_questions_600 JSON on startup + proactively warm cache
  useEffect(() => {
    let active = true;
    void hydrateFromIndexedDB()
      .then(
        ({
          questions: idbQ,
          settings: idbS,
          matchState: idbM,
          lastRoundIds: idbLastIds,
          sessionUsedIds: idbSessionIds,
          matchHistory: idbHistory,
        }) => {
          if (!active) return;
          if (idbQ && idbQ.length > 0) setQuestions(idbQ);
          if (idbS) setSettings(idbS);
          if (Array.isArray(idbLastIds)) setLastRoundIds(idbLastIds);
          if (Array.isArray(idbSessionIds)) setSessionUsedIds(idbSessionIds);
          if (Array.isArray(idbHistory)) setMatchHistory(idbHistory);
          if (idbM) {
            if (idbM.selectedCase) setSelectedCase(idbM.selectedCase);
            if (idbM.roundQuestions.length > 0) {
              setRoundQuestions(idbM.roundQuestions);
              setCurrentIndex(idbM.currentIndex);
              setCurrentTurn(idbM.currentTurn ?? (idbM.currentIndex % 2 === 0 ? 'red' : 'blue'));
              setRedScore(idbM.redScore);
              setBlueScore(idbM.blueScore);
              setRedStars(idbM.redStars);
              setBlueStars(idbM.blueStars);
              setRedBreakdown(
                idbM.redBreakdown ?? {
                  ...createEmptyBreakdown(),
                  questionPoints: idbM.redScore,
                }
              );
              setBlueBreakdown(
                idbM.blueBreakdown ?? {
                  ...createEmptyBreakdown(),
                  questionPoints: idbM.blueScore,
                }
              );
              setUnlockedEvidenceIds(idbM.unlockedEvidenceIds ?? []);
              setRedAccusation(idbM.redAccusation ?? null);
              setBlueAccusation(idbM.blueAccusation ?? null);
              setCulpritBonusAwarded(Boolean(idbM.culpritBonusAwarded));
            }
          }
        }
      )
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
      selectedCase,
      roundQuestions,
      currentIndex,
      currentTurn,
      redScore,
      blueScore,
      redStars,
      blueStars,
      redBreakdown,
      blueBreakdown,
      inProgress:
        stage === 'GAMEPLAY' ||
        stage === 'INTERROGATIONS' ||
        stage === 'EVIDENCE_ANALYSIS' ||
        stage === 'ACCUSATION',
      unlockedEvidenceIds,
      redAccusation,
      blueAccusation,
      culpritBonusAwarded,
    });
  }, [
    selectedCase,
    roundQuestions,
    currentIndex,
    currentTurn,
    redScore,
    blueScore,
    redStars,
    blueStars,
    redBreakdown,
    blueBreakdown,
    unlockedEvidenceIds,
    redAccusation,
    blueAccusation,
    culpritBonusAwarded,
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

  const activeBlueprint = useMemo(() => getCaseBlueprint(selectedCase), [selectedCase]);
  const activeEvidenceOrder = useMemo(() => getInvestigationOrder(selectedCase), [selectedCase]);
  const activeMissionTitle =
    selectedCase === 'case01' ? settings.missionTitle : activeBlueprint.title_ar;
  const activeCaseStory =
    selectedCase === 'case01' ? settings.caseStory : activeBlueprint.story_ar;

  const effectiveQuestionCount = useMemo(() => {
    if (activeQuestionPool.length === 0) return 0;
    return Math.min(Math.max(1, settings.questionCount), activeQuestionPool.length);
  }, [activeQuestionPool.length, settings.questionCount]);

  const handleUpdateQuestions = (next: Question[]) => {
    setQuestions(next);
    saveQuestions(next);
  };

  const handleUpdateSettings = (next: GameSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const registerUsedQuestionIds = useCallback((ids: string[]) => {
    if (ids.length === 0) return;
    setSessionUsedIds((prev) => {
      const merged = Array.from(new Set([...prev, ...ids]));
      saveSessionUsedIds(merged);
      return merged;
    });
  }, []);

  const handleResetSessionUsed = useCallback(() => {
    setSessionUsedIds([]);
    saveSessionUsedIds([]);
    setLastRoundIds([]);
    saveLastRoundIds([]);
  }, []);

  const recordCompletedMatch = useCallback((record: MatchHistoryRecord) => {
    setMatchHistory((prev) => {
      const idx = prev.findIndex((item) => item.id === record.id);
      const next =
        idx >= 0
          ? prev.map((item, i) => (i === idx ? record : item))
          : [record, ...prev].slice(0, 50);
      saveMatchHistory(next);
      return next;
    });
  }, []);

  const prepareNewMatch = useCallback(
    (overridePool?: Question[], overrideCount?: number) => {
      const pool = overridePool ?? activeQuestionPool;
      const targetCount = overrideCount ?? settings.questionCount;
      const usedBase = sessionUsedIds.length > 0 ? sessionUsedIds : lastRoundIds;
      const round = buildRoundQuestions(
        pool,
        targetCount,
        usedBase,
        settings.questionOrderMode
      );
      const nextIds = round.map((q) => q.id);

      setRoundQuestions(round);
      setLastRoundIds(nextIds);
      saveLastRoundIds(nextIds);
      registerUsedQuestionIds(nextIds);
      setCurrentIndex(0);
      setCurrentTurn('red');
      setRedScore(0);
      setBlueScore(0);
      setRedStars(0);
      setBlueStars(0);
      setRedBreakdown(createEmptyBreakdown());
      setBlueBreakdown(createEmptyBreakdown());
      setUnlockedEvidenceIds([]);
      setRedAccusation(null);
      setBlueAccusation(null);
      setCulpritBonusAwarded(false);
      setFeedback(null);
      return round;
    },
    [
      activeQuestionPool,
      lastRoundIds,
      registerUsedQuestionIds,
      sessionUsedIds,
      settings.questionCount,
      settings.questionOrderMode,
    ]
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
      const team: TeamId = currentTurn;
      let unlockedEvidenceId: EvidenceId | null = null;
      let pointsAwarded = 0;

      if (isCorrect) {
        const nextEvidence = activeEvidenceOrder.find(
          (id) => !unlockedEvidenceIds.includes(id)
        );
        const qPts = Math.max(1, settings.questionPoints || 1);
        let evBonus = 0;

        if (nextEvidence) {
          unlockedEvidenceId = nextEvidence;
          evBonus = Math.max(0, settings.evidenceUnlockBonus || 0);
          setUnlockedEvidenceIds((prev) =>
            prev.includes(nextEvidence) ? prev : [...prev, nextEvidence]
          );
          sfx.playEvidenceUnlock();
        } else {
          sfx.playCorrect();
        }

        pointsAwarded = qPts + evBonus;

        if (team === 'red') {
          setRedScore((s) => s + pointsAwarded);
          setRedStars((st) => st + 1);
          setRedBreakdown((b) => ({
            ...b,
            questionPoints: b.questionPoints + qPts,
            evidenceBonus: b.evidenceBonus + evBonus,
          }));
        } else {
          setBlueScore((s) => s + pointsAwarded);
          setBlueStars((st) => st + 1);
          setBlueBreakdown((b) => ({
            ...b,
            questionPoints: b.questionPoints + qPts,
            evidenceBonus: b.evidenceBonus + evBonus,
          }));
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
        pointsAwarded,
      });
    },
    [
      activeEvidenceOrder,
      currentIndex,
      currentTurn,
      feedback,
      roundQuestions,
      settings.evidenceUnlockBonus,
      settings.questionPoints,
      unlockedEvidenceIds,
    ]
  );

  const handleNextQuestion = useCallback(() => {
    if (!feedback) return;
    setFeedback(null);
    if (currentIndex + 1 >= roundQuestions.length) {
      setStage('INTERROGATIONS');
    } else {
      setCurrentIndex((idx) => idx + 1);
      if (settings.turnSwitchMode === 'auto') {
        setCurrentTurn((prev) => (prev === 'red' ? 'blue' : 'red'));
      }
    }
  }, [currentIndex, feedback, roundQuestions.length, settings.turnSwitchMode]);

  const handleDrawReplacementQuestion = useCallback(() => {
    const currentQ = roundQuestions[currentIndex];
    const drawn = drawNextSessionQuestion(
      activeQuestionPool,
      sessionUsedIds,
      settings.questionOrderMode,
      currentQ?.id
    );
    if (!drawn) return;
    setSessionUsedIds(drawn.nextUsedIds);
    saveSessionUsedIds(drawn.nextUsedIds);
    setRoundQuestions((prev) =>
      prev.map((q, idx) => (idx === currentIndex ? drawn.question : q))
    );
    setFeedback(null);
  }, [activeQuestionPool, currentIndex, roundQuestions, sessionUsedIds, settings.questionOrderMode]);

  const openTeacherPanelFrom = (from: GameStage) => {
    setPreviousStage(from);
    setStage('TEACHER_PANEL');
  };

  const handleResetScores = () => {
    setCurrentIndex(0);
    setCurrentTurn('red');
    setRedScore(0);
    setBlueScore(0);
    setRedStars(0);
    setBlueStars(0);
    setRedBreakdown(createEmptyBreakdown());
    setBlueBreakdown(createEmptyBreakdown());
    setUnlockedEvidenceIds([]);
    setRedAccusation(null);
    setBlueAccusation(null);
    setCulpritBonusAwarded(false);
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
    setSessionUsedIds([]);
    const freshRound = buildRoundQuestions(
      defaults.questions,
      defaults.settings.questionCount,
      [],
      defaults.settings.questionOrderMode
    );
    setRoundQuestions(freshRound);
    setCurrentIndex(0);
    setCurrentTurn('red');
    setRedScore(0);
    setBlueScore(0);
    setRedStars(0);
    setBlueStars(0);
    setRedBreakdown(createEmptyBreakdown());
    setBlueBreakdown(createEmptyBreakdown());
    setUnlockedEvidenceIds([]);
    setRedAccusation(null);
    setBlueAccusation(null);
    setCulpritBonusAwarded(false);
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
          matchHistoryCount={matchHistory.length}
          onPlayGame={() => {
            setSelectedCase('case01');
            setStage('MATCH_SETUP');
          }}
          onPlayCase02={() => {
            setSelectedCase('case02');
            setStage('MATCH_SETUP');
          }}
          onOpenTeamsAndResults={() => setStage('TEAMS_RESULTS')}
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

      {stage === 'TEAMS_RESULTS' && (
        <TeamsAndResultsStage
          settings={settings}
          currentCase01RedScore={redScore}
          currentCase01BlueScore={blueScore}
          currentCase01RedBreakdown={redBreakdown}
          currentCase01BlueBreakdown={blueBreakdown}
          matchHistory={matchHistory}
          onUpdateSettings={handleUpdateSettings}
          onDeleteHistoryItem={(id) => {
            const next = matchHistory.filter((item) => item.id !== id);
            setMatchHistory(next);
            saveMatchHistory(next);
          }}
          onClearHistory={() => {
            setMatchHistory([]);
            saveMatchHistory([]);
          }}
          onBack={() => setStage('MAIN_MENU')}
        />
      )}

      {stage === 'MATCH_SETUP' && (
        <MatchSetupStage
          selectedCase={selectedCase}
          settings={settings}
          availableQuestionCount={activeQuestionPool.length}
          totalBankCount={questions.length}
          sessionUsedCount={sessionUsedIds.length}
          categorySummaries={categorySummaries}
          isBankLoading={isBankLoading}
          onChangeSelectedCase={setSelectedCase}
          onUpdateSettings={handleUpdateSettings}
          onResetSessionUsed={handleResetSessionUsed}
          onStartMission={handleStartMissionFlow}
          onBackToMenu={() => setStage('MAIN_MENU')}
          onOpenTeacherPanel={() => openTeacherPanelFrom('MATCH_SETUP')}
        />
      )}

      {stage === 'CASE_BRIEFING' && (
        <CaseBriefingStage
          missionTitle={activeMissionTitle}
          caseStory={activeCaseStory}
          questionCount={roundQuestions.length || effectiveQuestionCount}
          backdropSrc={activeBlueprint.briefingBackdropSrc}
          onContinue={() => setStage('CRIME_SCENE')}
        />
      )}

      {stage === 'CRIME_SCENE' && (
        <CrimeSceneStage
          caseBlueprint={activeBlueprint}
          onBack={() => setStage('CASE_BRIEFING')}
          onContinue={() => setStage('SUSPECTS')}
        />
      )}

      {stage === 'SUSPECTS' && (
        <SuspectsStage
          caseBlueprint={activeBlueprint}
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
          evidenceCount={activeBlueprint.investigationEvidence.length}
          trueAnswerBonus={settings.trueAnswerBonus}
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
          caseBlueprint={activeBlueprint}
          missionTitle={activeMissionTitle}
          questions={roundQuestions}
          currentIndex={currentIndex}
          currentTurn={currentTurn}
          turnSwitchMode={settings.turnSwitchMode}
          redTeamName={settings.redTeamName}
          blueTeamName={settings.blueTeamName}
          redScore={redScore}
          blueScore={blueScore}
          redStars={redStars}
          blueStars={blueStars}
          redBreakdown={redBreakdown}
          blueBreakdown={blueBreakdown}
          unlockedEvidenceIds={unlockedEvidenceIds}
          feedback={feedback}
          autoAdvanceSeconds={settings.autoAdvanceSeconds}
          soundEnabled={settings.soundEnabled}
          showStageInfoBar={settings.showStageInfoBar}
          onSelectAnswer={handleSelectAnswer}
          onNextQuestion={handleNextQuestion}
          onSwitchTurnManual={() => {
            sfx.playClick();
            setCurrentTurn((t) => (t === 'red' ? 'blue' : 'red'));
          }}
          onReplaceQuestion={() => {
            sfx.playClick();
            handleDrawReplacementQuestion();
          }}
          onAdjustManualScore={(team, delta) => {
            sfx.playClick();
            if (team === 'red') {
              setRedBreakdown((b) => ({ ...b, manualPoints: b.manualPoints + delta }));
              setRedScore((s) => Math.max(0, s + delta));
            } else {
              setBlueBreakdown((b) => ({ ...b, manualPoints: b.manualPoints + delta }));
              setBlueScore((s) => Math.max(0, s + delta));
            }
          }}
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
          caseBlueprint={activeBlueprint}
          onExitToMenu={() => setStage('MAIN_MENU')}
          onContinue={() => setStage('EVIDENCE_ANALYSIS')}
        />
      )}

      {stage === 'EVIDENCE_ANALYSIS' && (
        <EvidenceAnalysisStage
          caseBlueprint={activeBlueprint}
          redTeamName={settings.redTeamName}
          blueTeamName={settings.blueTeamName}
          analysisPoints={settings.analysisPoints}
          unlockedEvidenceIds={unlockedEvidenceIds}
          onUnlockEvidence={(id) =>
            setUnlockedEvidenceIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
          }
          onUnlockAllInvestigation={() =>
            setUnlockedEvidenceIds([...activeEvidenceOrder])
          }
          onAwardAnalysisPoints={(team) => {
            const pts = Math.max(0, settings.analysisPoints || 0);
            if (pts <= 0) return;
            if (team === 'red') {
              setRedBreakdown((b) => ({ ...b, analysisPoints: b.analysisPoints + pts }));
              setRedScore((s) => s + pts);
            } else {
              setBlueBreakdown((b) => ({ ...b, analysisPoints: b.analysisPoints + pts }));
              setBlueScore((s) => s + pts);
            }
          }}
          onBack={() => setStage('INTERROGATIONS')}
          onContinue={() => setStage('ACCUSATION')}
        />
      )}

      {stage === 'ACCUSATION' && (
        <AccusationStage
          caseBlueprint={activeBlueprint}
          redTeamName={settings.redTeamName}
          blueTeamName={settings.blueTeamName}
          trueAnswerBonus={settings.trueAnswerBonus}
          redAccusation={redAccusation}
          blueAccusation={blueAccusation}
          onSetAccusation={(team, accusation) => {
            if (team === 'red') setRedAccusation(accusation);
            else setBlueAccusation(accusation);
          }}
          onBack={() => setStage('EVIDENCE_ANALYSIS')}
          onRevealTruth={() => {
            if (!culpritBonusAwarded) {
              const culpritId = activeBlueprint.case_truth.culprit_id;
              const bonus = Math.max(0, settings.trueAnswerBonus || 20);
              const redHit = redAccusation?.suspectId === culpritId ? bonus : 0;
              const blueHit = blueAccusation?.suspectId === culpritId ? bonus : 0;
              const nextRedBd: TeamScoreBreakdown = {
                ...redBreakdown,
                trueAnswerBonus: redHit,
              };
              const nextBlueBd: TeamScoreBreakdown = {
                ...blueBreakdown,
                trueAnswerBonus: blueHit,
              };
              setRedBreakdown(nextRedBd);
              setBlueBreakdown(nextBlueBd);
              if (redHit > 0) setRedScore((s) => s + redHit);
              if (blueHit > 0) setBlueScore((s) => s + blueHit);
              setCulpritBonusAwarded(true);

              const result = resolveCompetitiveWinner(
                nextRedBd,
                nextBlueBd,
                settings.tieBreakerRule
              );
              recordCompletedMatch({
                id: `${selectedCase === 'case02' ? 'c02' : 'c01'}_${Date.now()}`,
                caseId: selectedCase,
                caseTitle: activeMissionTitle,
                playedAt: Date.now(),
                redTeamName: settings.redTeamName,
                blueTeamName: settings.blueTeamName,
                redTotal: result.redTotal,
                blueTotal: result.blueTotal,
                winner: result.winner,
                redBreakdown: nextRedBd,
                blueBreakdown: nextBlueBd,
                badges: {
                  red: computeEarnedBadges(nextRedBd, nextBlueBd),
                  blue: computeEarnedBadges(nextBlueBd, nextRedBd),
                },
              });
            }
            setStage('FINAL_REVEAL');
          }}
        />
      )}

      {stage === 'FINAL_REVEAL' && (
        <FinalRevealStage
          caseBlueprint={activeBlueprint}
          redTeamName={settings.redTeamName}
          blueTeamName={settings.blueTeamName}
          trueAnswerBonus={settings.trueAnswerBonus}
          redAccusation={redAccusation}
          blueAccusation={blueAccusation}
          onContinueToResults={() => setStage('VICTORY')}
        />
      )}

      {stage === 'VICTORY' && (
        <VictoryStage
          caseId={selectedCase}
          missionTitle={activeMissionTitle}
          redTeamName={settings.redTeamName}
          blueTeamName={settings.blueTeamName}
          redBreakdown={redBreakdown}
          blueBreakdown={blueBreakdown}
          tieBreakerRule={settings.tieBreakerRule}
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
                    sessionUsedIds,
                    settings.questionOrderMode
                  );
                  registerUsedQuestionIds(extras.map((e) => e.id));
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
