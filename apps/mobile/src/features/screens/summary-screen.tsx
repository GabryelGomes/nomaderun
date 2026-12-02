import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Share, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { NeighborhoodFlip } from '@/components/celebration/neighborhood-flip';
import { neighborhoodZonesFrom } from '@/components/celebration/neighborhood-math';
import { CelebrationSequence, renderCelebrationMoment, type CelebrationEvent} from '@/components/celebration';
import { Icon, type IconName } from '@/components/icon';
import { CountUp, FadeUp, ProgressBar, RevealText, ShimmerSkeleton, Stagger, useReducedMotionSetting } from '@/components/motion';
import { PermissionPrimer } from '@/components/permission-primer';
import { ScreenScroll } from '@/components/screen';
import { StatTile } from '@/components/stat-tile';
import { TeamBadge } from '@/components/team-badge';
import { EmptyState, Surface } from '@/components/surface';
import { Text } from '@/components/text';
import TerritoryMap from '@/components/territory-map';
import { cellCenter } from '@/domain/grid';
import { levelProgress } from '@/domain/progression';
import { formatDuration } from '@/domain/geo';
import { DEMO_CENTER } from '@/demo/demo-data';
import { distanceLabel, distanceSpoken, formatDistance, formatInt, formatPaceIn, formatXp, paceLabel, signedInt, useDistanceUnit, zoneDisplayName } from '@/features/format';
import { mapZonesNear } from '@/features/map-data';
import { NeonBackdrop } from '@/features/auth/neon-backdrop';
import { notificationPermissionStatus, requestNotificationPermission, shouldAskNotifications } from '@/features/run/notification-permission';
import { RouteDraw } from '@/features/run/route-draw';
import { ROUTE_DRAW_MS } from '@/features/run/route-draw.math';
import { summaryCelebrations, summaryIntro } from '@/features/run/summary-celebration';
import { RunStatsView } from '@/features/run/run-stats-view';
import { invalidReasons, personalBests, type RunSummary } from '@/features/run/summary-model';
import type { SummaryXp } from '@/features/run/summary-extras';
import { useRunRecord } from '@/features/run/use-run-record';
import { getInvalidStretches } from '@/services/api/track-repo';
import { useGame } from '@/store/game-store';
import { useZones } from '@/store/zones-store';
import { neon, neonTeam } from '@/theme/neon';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const OUTCOME_LABEL = { conquered: 'Conquistada', defended: 'Defendida', influence: 'Mais domínio', none: 'Sem pontos' } as const;

/** Ritmo do roteiro (ms): rota → números → conquistas (CelebrationSequence) → nível → Compartilhar. */
const NUMBERS_AT = ROUTE_DRAW_MS + 100;
const NUMBER_STEP = 80;
const COUNT_MS = 900;
const CONQUESTS_AT = NUMBERS_AT + 3 * NUMBER_STEP + COUNT_MS;
/** Altura do palco das conquistas (o maior momento, a zona conquistada, cabe inteiro). */
const CONQUEST_STAGE = 300;
const renderMoment = renderCelebrationMoment();

const CHIP_ICON: Partial<Record<CelebrationEvent['kind'], IconName>> = { 'zone-captured': 'flag', 'zone-defended': 'shield', xp: 'trophy' };

/**
 * Depois do roteiro: as conquistas viram chips (wireframe 10), uma linha que quebra. UX-10: sem o XP (ele mora no
 * bloco de recompensas) e sem a zona que já é o título da tela.
 */
function ConquestChips({ events, headline }: { events: readonly CelebrationEvent[]; headline?: string }) {
  const { colors } = useTheme();
  // Chip nunca mais largo que a tela (com fonte grande, o nome da zona passava da borda): o Stagger embrulha cada
  // chip, então o limite é em pontos, não em %.
  const maxChip = useWindowDimensions().width - space[4] * 2;
  const kept = events.filter((e) => e.kind !== 'xp' && !(e.kind === 'zone-captured' && headline !== undefined && e.payload.zone === headline));
  // F8 onda D: zonas sem número (UX-29) podem ter o mesmo nome ("Jardim Goiás · perto do Shopping" 2×): 1 chip com a
  // contagem, em vez de 2 chips iguais.
  const text = (e: CelebrationEvent) => (e.kind === 'zone-captured' ? e.payload.zone : e.kind === 'zone-defended' ? `${e.payload.zone} defendida` : e.label);
  const groups = new Map<string, { e: CelebrationEvent; n: number }>();
  for (const e of kept) {
    const k = `${e.kind}|${text(e)}`;
    const g = groups.get(k);
    if (g) g.n += 1;
    else groups.set(k, { e, n: 1 });
  }
  const shown = [...groups.values()];
  if (shown.length === 0) return null;
  return (
    <Stagger testID="resumo-conquistas-lista" gap={space[2]} style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
      {shown.map(({ e, n }) => (
        <View
          key={e.id}
          accessible
          accessibilityLabel={n > 1 ? `${e.label} (${n} zonas)` : e.label}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: space[1],
            minHeight: 36,
            maxWidth: maxChip,
            paddingHorizontal: space[3],
            borderRadius: radius.pill,
            borderWidth: 1,
            borderColor: colors.lineControl,
            backgroundColor: colors.surface,
          }}>
          <Icon name={CHIP_ICON[e.kind] ?? 'check'} size={14} color={colors.accentText} />
          {/* F8-D (fonte ×1,3): o chip cresce para 2 linhas e a contagem "· 2 zonas" não some. */}
          <Text variant="caption" numberOfLines={2} style={{ flexShrink: 1 }}>
            {n > 1 ? `${text(e)} · ${n} zonas` : text(e)}
          </Text>
        </View>
      ))}
    </Stagger>
  );
}

export type SummaryScreenProps = {
  /** Encaixe do bloco "Recompensas" da E7 (missões, baú, XP da semana). */
  rewards?: ReactNode;
  /** Encaixe dos momentos da E7 (F8 · B2): 1º trecho, recorde, bairro novo e a fala do líder. */
  moments?: ReactNode;
  /** Encaixe do "Quando você corre de novo?" da E7 (D-94), depois das recompensas. */
  plan?: ReactNode;
  /** Encaixe do `<ShareButton>` da E8 (card com imagem). Sem ele, compartilha o texto. */
  /**
   * XP e nível que o servidor creditou de fato (bloco "Recompensas" da E7: corrida + baús + missões). Com ele, o
   * nível e o "+X XP" do resumo mostram o mesmo número do bloco; sem ele (servidor v1), o `xp` da corrida.
   */
  xp?: SummaryXp | null;
  renderShare?: (ctx: { runId: string; status: RunSummary['status'] | null; onShared?: () => void }) => ReactNode;
};

/**
 * Resumo da corrida (RF-006, UC-01 passos 9, A1, E1, E2): oficial do servidor ou provisório.
 * v2 (T7.2.7): sequência cinematográfica — a rota se desenha, os números contam, as conquistas aparecem uma
 * a uma (com "Pular"), o nível enche e o Compartilhar é a ação primária ("Concluir" vira link).
 */
export function SummaryScreen({ rewards, moments, plan, renderShare, xp }: SummaryScreenProps = {}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotionSetting();
  const { id } = useLocalSearchParams<{ id: string }>();
  const record = useRunRecord(id);
  const zones = useZones((s) => s.zones);
  const faction = useGame((s) => s.faction) ?? 'striders';
  const xpTotal = useGame((s) => s.xp);
  const localRuns = useGame((s) => s.localRuns);
  const unit = useDistanceUnit();
  const center = record.path[Math.floor(record.path.length / 2)] ?? DEMO_CENTER;
  const [details, setDetails] = useState(false);
  const mapZones = useMemo(() => (details ? mapZonesNear(zones, center, 1200) : []), [details, zones, center]);

  const r = record.summary;
  const official = record.state === 'official';
  const conquered = official && r ? r.zones.filter((z) => z.outcome === 'conquered') : [];
  const highlight = conquered[0];
  // F8 · C1 (E5): "Antes e depois do bairro", só com o resultado oficial e alguma zona que mudou de dono.
  const flipZones = useMemo(() => (official && r && r.status !== 'review' && r.status !== 'rejected' ? neighborhoodZonesFrom(r.zones, cellCenter) : null), [official, r]);
  const events = useMemo(() => (r ? summaryCelebrations(r, official, faction, xp?.gained) : []), [r, official, faction, xp?.gained]);
  const [sequenceDone, setSequenceDone] = useState(false);
  /** Sem conquista confirmada, o roteiro vai direto ao nível (depois dos números). */
  const done = sequenceDone || events.length === 0;
  // O palco das conquistas sobe por cima da tela depois da rota e dos números (no tempo do roteiro).
  const [stageOn, setStageOn] = useState(false);
  const hasEvents = events.length > 0;
  useEffect(() => {
    if (!hasEvents || sequenceDone) return;
    const t = setTimeout(() => setStageOn(true), reduced ? 0 : CONQUESTS_AT);
    return () => clearTimeout(t);
  }, [hasEvents, sequenceDone, reduced]);

  // UC-01 E1 (P-20): trechos inválidos do resultado oficial em cinza no mapa.
  const invalidKey = official && r ? JSON.stringify(r.invalidSegments.map((g) => [g.fromSeq, g.toSeq])) : '[]';
  const [invalidPaths, setInvalidPaths] = useState<{ key: string; paths: { lat: number; lng: number }[][] }>({ key: '[]', paths: [] });
  useEffect(() => {
    if (!id || invalidKey === '[]') return;
    let alive = true;
    const ranges = (JSON.parse(invalidKey) as [number, number][]).map(([fromSeq, toSeq]) => ({ fromSeq, toSeq }));
    void getInvalidStretches(id, ranges).then((res) => alive && res.ok && setInvalidPaths({ key: invalidKey, paths: res.data }));
    return () => {
      alive = false;
    };
  }, [id, invalidKey]);

  // D-72: a permissão de notificação é pedida depois da 1ª conquista, com a explicação antes.
  const [askNotif, setAskNotif] = useState(false);
  const conqueredCount = conquered.length;
  useEffect(() => {
    if (!done || conqueredCount === 0) return;
    let alive = true;
    void notificationPermissionStatus().then((st) => alive && setAskNotif(shouldAskNotifications(conqueredCount, st) === 'ask'));
    return () => {
      alive = false;
    };
  }, [done, conqueredCount]);

  if (record.state === 'loading') {
    return (
      <View testID="tela-resumo" style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', padding: space[4], gap: space[4] }}>
        <ShimmerSkeleton shape="card" height={180} accessibilityLabel="Carregando a corrida" />
        <ShimmerSkeleton shape="line" lines={3} />
      </View>
    );
  }

  if (!r) {
    return (
      <View testID="tela-resumo" style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', padding: space[4] }}>
        <EmptyState
          title={record.state === 'missing' ? 'Corrida não encontrada' : 'Resultado a caminho'}
          body={record.state === 'missing' ? 'Pode ter sido descartada.' : 'O oficial sai em instantes.'}
          action={<Button testID="resumo-ver-atividades" label="Ver atividades" onPress={() => router.replace('/atividades')} />}
        />
      </View>
    );
  }

  const reasons = invalidReasons(r);
  const invalidCount = r.invalidSegments.length;
  const runId = id ?? '';
  const share = () =>
    Share.share({
      message: `Corri ${formatDistance(r.meters, unit)} ${distanceLabel(unit)} a ${r.avgPace ? formatPaceIn(r.avgPace, unit) : '--:--'}${paceLabel(unit)} no NOMADE RUN e ${conquered.length ? `conquistei ${conquered.length} zona(s)` : 'pintei o bairro'}.`,
    });

  // 1 linha por estado (F1 §5.5); o porquê fica em "Ver detalhes".
  const banner =
    record.state === 'failed'
      ? { title: 'Não deu para enviar', body: record.error ?? 'O servidor recusou esta corrida.', tone: colors.danger }
      : record.state !== 'official'
        ? { title: 'Provisório', body: 'Confirmamos ao sincronizar.', tone: colors.line }
        : r.status === 'rejected'
          ? { title: 'Corrida rejeitada', body: 'Localização simulada.', tone: colors.danger }
          : r.status === 'review'
            ? { title: 'Em revisão', body: 'Pontua depois da aprovação.', tone: colors.line }
            : null;

  const at = (ms: number) => (reduced ? 0 : ms);
  const lvl = xp ?? levelProgress(xpTotal); // D-92: uma curva só
  const gained = xp?.gained ?? r.xp;
  const teamColor = neonTeam[faction];
  const time = formatDuration(r.movingSeconds);

  return (
    <View style={{ flex: 1 }}>
      <ScreenScroll
        testID="tela-resumo"
        // Neon (D-59): conquista = o fundo herói do login (rota animada); senão, a luz ambiente padrão.
        background={highlight ? <NeonBackdrop /> : undefined}
        footer={
          <View style={{ gap: space[1] }}>
            {renderShare ? renderShare({ runId, status: official ? r.status : null }) : <Button testID="resumo-compartilhar" label="Compartilhar" icon="share" size="lg" wide onPress={share} />}
            <Button testID="resumo-concluir" label="Concluir" kind="ghost" wide onPress={() => (router.canDismiss() ? router.dismissAll() : router.replace('/atividades'))} />
          </View>
        }>
        {highlight ? (
          <View testID="resumo-zona-conquistada" accessible accessibilityRole="header" accessibilityLabel={`Zona conquistada: ${zoneDisplayName(highlight.name)}`} style={{ alignItems: 'center', gap: space[1] }}>
            <Text variant="label" color={neon.orangeText} style={{ textTransform: 'uppercase' }}>
              Zona conquistada
            </Text>
            <RevealText variant="headline" align="center" header={false}>
              {zoneDisplayName(highlight.name)}
            </RevealText>
          </View>
        ) : (
          <RevealText testID="resumo-titulo" variant="headline">
            Corrida concluída
          </RevealText>
        )}

        {banner ? (
          <FadeUp delay={at(150)}>
            <Surface style={{ borderWidth: 1, borderColor: banner.tone, flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
              <View testID={record.state === 'official' ? `resumo-status-${r.status}` : `resumo-status-${record.state}`} accessible accessibilityRole="summary" style={{ flex: 1, gap: 2 }}>
                <Text variant="bodyBold">{banner.title}</Text>
                <Text variant="small" muted numberOfLines={2}>
                  {banner.body}
                </Text>
              </View>
              {record.state === 'provisional' || record.state === 'failed' ? (
                <Button
                  testID="resumo-sincronizar"
                  label={record.retrying ? 'Enviando…' : 'Enviar agora'}
                  kind="secondary"
                  disabled={record.retrying || record.state === 'failed'}
                  onPress={() => void record.retry()}
                />
              ) : null}
            </Surface>
          </FadeUp>
        ) : null}

        {/* 1. A rota se desenha (800 ms), na cor neon do time. */}
        <Surface padded={false} style={{ overflow: 'hidden', backgroundColor: colors.surfaceSunken }}>
          <RouteDraw testID="resumo-rota" path={record.path} color={teamColor} height={180} />
        </Surface>

        {/* 2. Os números contam (4 grandes; o resto fica em "Ver detalhes"). */}
        <View testID="resumo-metricas" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
          <View style={{ flexDirection: 'row', gap: space[2], width: '100%' }}>
            <StatTile
              label="Distância"
              value={formatDistance(r.meters, unit)}
              unit={distanceLabel(unit)}
              valueSlot={
                <CountUp
                  value={r.meters}
                  format={(n) => formatDistance(n, unit)}
                  variant="headline"
                  delay={at(NUMBERS_AT)}
                  duration={COUNT_MS}
                  accessibilityLabel={`${formatDistance(r.meters, unit)} ${distanceSpoken(unit)}`}
                />
              }
            />
            <StatTile
              label="Tempo"
              value={time}
              valueSlot={
                <CountUp
                  value={r.movingSeconds}
                  format={formatDuration}
                  variant="headline"
                  delay={at(NUMBERS_AT + NUMBER_STEP)}
                  duration={COUNT_MS}
                  accessibilityLabel={`Tempo em movimento ${time}`}
                />
              }
            />
          </View>
          <View style={{ flexDirection: 'row', gap: space[2], width: '100%' }}>
            <StatTile
              label="Ritmo"
              value={r.avgPace ? formatPaceIn(r.avgPace, unit) : '--:--'}
              unit={paceLabel(unit)}
              valueSlot={
                <CountUp
                  value={r.avgPace ?? 0}
                  from={r.avgPace ? r.avgPace + 120 : 0}
                  format={(n) => (r.avgPace ? formatPaceIn(n, unit) : '--:--')}
                  variant="headline"
                  delay={at(NUMBERS_AT + 2 * NUMBER_STEP)}
                  duration={COUNT_MS}
                  accessibilityLabel={`Ritmo médio ${r.avgPace ? formatPaceIn(r.avgPace, unit) : 'indisponível'} por ${unit === 'mi' ? 'milha' : 'quilômetro'}`}
                />
              }
            />
            <StatTile
              label="Território"
              value={signedInt(r.rpTotal)}
              unit={Math.round(r.rpTotal) === 1 ? 'ponto' : 'pontos'}
              accent={neon.orangeText}
              valueSlot={
                <CountUp
                  value={r.rpTotal}
                  format={(n) => signedInt(n)}
                  variant="headline"
                  color={neon.orangeText}
                  delay={at(NUMBERS_AT + 3 * NUMBER_STEP)}
                  duration={COUNT_MS}
                  accessibilityLabel={`mais ${r.rpTotal} pontos de território`}
                />
              }
            />
          </View>
          {record.simulated ? (
            <Text variant="caption" muted>
              Simulação (demonstração)
            </Text>
          ) : null}
          {r.beatGhost !== null ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }} accessible accessibilityLabel={r.beatGhost ? 'Você venceu o fantasma' : 'O fantasma venceu desta vez'}>
              <Icon name="ghost" size={20} color={r.beatGhost ? neon.orangeText : colors.textSecondary} />
              <Text variant="bodyBold">{r.beatGhost ? 'Venceu o fantasma!' : 'O fantasma venceu'}</Text>
            </View>
          ) : null}
        </View>

        {/* 3. As conquistas, uma a uma (E5): só o que o servidor confirmou. "Pular" leva tudo ao fim. */}
        {/* 3. As conquistas tocam no palco por cima da tela (abaixo); no fim, ficam aqui como chips. */}
        {events.length > 0 && sequenceDone ? <ConquestChips events={events} headline={highlight?.name} /> : null}

        {/* 4. O nível (XP do servidor) enche depois das conquistas. UX-10: com o bloco de recompensas da E7, o nível e o
            XP moram só nele (1 vez cada); este cartão fica para o servidor v1, que não manda o bloco. */}
        {done && !rewards ? (
          <FadeUp delay={at(events.length ? 0 : CONQUESTS_AT)}>
            <Surface style={{ gap: space[2] }}>
              <View testID="resumo-nivel" style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
                <TeamBadge faction={faction} size={32} />
                <Text variant="title" style={{ flex: 1 }}>
                  Nível {lvl.level}
                </Text>
                {gained > 0 ? (
                  <Text variant="bodyBold" tabular color={neon.orangeText} testID="resumo-xp">
                    {formatXp(gained)}
                  </Text>
                ) : null}
              </View>
              <ProgressBar
                value={lvl.needed > 0 ? lvl.intoLevel / lvl.needed : 0}
                color={neonTeam[faction]}
                ghost={false}
                height={10}
                delay={at(150)}
                accessibilityLabel={`${lvl.intoLevel} de ${lvl.needed} XP para o nível ${lvl.level + 1}`}
              />
            </Surface>
          </FadeUp>
        ) : null}

        {/* F8 · C1 (E5): o bairro antes → depois (800 ms), as zonas viradas acendendo uma a uma (máx. 5). */}
        {done && flipZones ? <NeighborhoodFlip testID="resumo-bairro-antes-depois" path={record.path} zones={flipZones} team={faction} routeColor={teamColor} delay={at(200)} /> : null}

        {/* Momentos da E7 (só com dado real): 1º trecho ou recorde, bairro novo e o líder comentando o feito. */}
        {done && moments ? moments : null}

        {/* Encaixe do bloco "Recompensas" da E7 (missões, baú, semana). */}
        {done && rewards ? <FadeUp delay={at(200)}>{rewards}</FadeUp> : null}

        {/* D-94: "Quando você corre de novo?" (E7). */}
        {done && plan ? plan : null}

        {/* 6ª bateria (DEF-003): parciais, gráfico de ritmo e recordes (RF-006) aparecem sem precisar abrir os detalhes. */}
        {r.stats ? (
          <RunStatsView
            stats={r.stats}
            unit={unit}
            bests={personalBests(
              r.stats,
              localRuns.filter((lr) => lr.id !== id && lr.startedAt < (localRuns.find((x) => x.id === id)?.startedAt ?? Infinity)).map((lr) => lr.summary?.stats),
            )}
          />
        ) : null}

        <Button testID="resumo-detalhes" label={details ? 'Esconder detalhes' : 'Ver detalhes'} kind="ghost" icon="route" onPress={() => setDetails((d) => !d)} />

        {details ? (
          <Stagger gap={space[4]}>
            <Surface padded={false} style={{ overflow: 'hidden', height: 200 }}>
              <TerritoryMap
                zones={mapZones}
                myFaction={faction}
                center={center}
                span={1500}
                path={record.path}
                pathColor={teamColor}
                invalidPaths={invalidPaths.key === invalidKey ? invalidPaths.paths : undefined}
                interactive={false}
              />
            </Surface>
            <Surface>
              <Text variant="title" accessibilityRole="header">
                Território
              </Text>
              {r.zones.length === 0 ? (
                <Text muted>{r.status === 'review' || r.status === 'rejected' ? 'Pontua após a aprovação.' : 'Nenhuma zona pontuou.'}</Text>
              ) : (
                r.zones.slice(0, 8).map((z) => (
                  <View key={z.zoneId} testID={`resumo-zona-${z.zoneId}`} style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 44 }}>
                    <TeamBadge faction={z.ownerAfter} size={30} />
                    <View style={{ flex: 1 }}>
                      <Text variant="bodyBold" numberOfLines={2}>
                        {zoneDisplayName(z.name)}
                      </Text>
                      <Text variant="small" muted>
                        {OUTCOME_LABEL[z.outcome]}, {Math.round(z.meters)} m
                      </Text>
                    </View>
                    <Text variant="bodyBold" tabular color={z.rp > 0 ? colors.accentText : undefined}>
                      {signedInt(z.rp)}
                    </Text>
                  </View>
                ))
              )}
              {!official && r.zones.length > 0 ? (
                <Text variant="caption" muted>
                  Estimativa do aparelho.
                </Text>
              ) : null}
              {r.newFogCells > 0 ? (
                <Text variant="small" muted accessibilityLabel={`Mais ${r.newFogCells} ruas novas no Atlas`}>
                  {`+${formatInt(r.newFogCells)} ${r.newFogCells === 1 ? 'rua nova' : 'ruas novas'} no Atlas`}
                </Text>
              ) : null}
            </Surface>
            {reasons.length > 0 || r.review ? (
              <Surface style={{ borderWidth: 1, borderColor: colors.line }}>
                <View testID="resumo-trechos-invalidos" style={{ gap: space[2] }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
                    <Icon name="warning" size={20} color={colors.text} />
                    <Text variant="title" accessibilityRole="header" style={{ flex: 1 }}>
                      Não contou
                    </Text>
                  </View>
                  {r.review ? <Text>{r.review.message}</Text> : null}
                  {reasons.map((reason) => (
                    <Text key={reason}>{reason}</Text>
                  ))}
                  {invalidCount > 0 && r.status !== 'rejected' ? (
                    <Text variant="small" muted>
                      {invalidCount} trecho{invalidCount > 1 ? 's' : ''} em cinza
                    </Text>
                  ) : null}
                </View>
              </Surface>
            ) : null}
          </Stagger>
        ) : null}
      </ScreenScroll>
      {stageOn && !sequenceDone && r ? (
        // Palco cinematográfico: um momento por vez, centralizado, com "Pular" (E5). Toque na área adianta.
        <FadeUp distance={0} duration={200} style={{ position: 'absolute', inset: 0 }}>
          <View
            style={{ flex: 1, justifyContent: 'center', paddingTop: insets.top + space[4], paddingBottom: insets.bottom + space[4], paddingHorizontal: space[4], backgroundColor: 'rgba(7,7,8,0.9)' }}>
            <CelebrationSequence
              testID="resumo-conquistas"
              events={events}
              layout="single"
              // react-native-web responde sempre "leitor de tela ligado" (`isScreenReaderEnabled` → true), o que
              // pularia o roteiro inteiro na web. Pedido à E5: tratar isso dentro do CelebrationSequence.
              intro={summaryIntro(formatDistance(r.meters, unit), formatDuration(r.movingSeconds), distanceLabel(unit))}
              renderMoment={(m, ctx) => <View style={{ minHeight: CONQUEST_STAGE, justifyContent: 'center' }}>{renderMoment(m, ctx)}</View>}
              onDone={() => setSequenceDone(true)}
            />
          </View>
        </FadeUp>
      ) : null}
      {askNotif ? (
        <View style={{ position: 'absolute', inset: 0, backgroundColor: colors.background, paddingTop: insets.top, paddingBottom: insets.bottom }}>
          <PermissionPrimer
            testID="resumo-avisos"
            icon="bell"
            title="Saiba quando atacarem"
            body="Um aviso a cada invasão."
            ctaLabel="Ativar avisos"
            footnote="Dá para desligar quando quiser."
            onPress={() => {
              setAskNotif(false);
              void requestNotificationPermission();
            }}
            secondaryLabel="Agora não"
            onSecondary={() => setAskNotif(false)}
          />
        </View>
      ) : null}
    </View>
  );
}
