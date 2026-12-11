import React, { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { AccessibleModal } from '../../components/ui/AccessibleModal';
import { Button } from '../../components/ui/Button';
import { ChoiceChips, PageHeading } from '../../components/ui/FormParts';
import { CheckRow } from '../../components/ui/ListParts';
import { ProgressFill } from '../../components/ui/Reveal';
import { ErrorState, OfflineBanner, Skeleton } from '../../components/ui/States';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import { pickWebFile } from '../../utils/pickWebFile';
import type { ActivationStepState, CompanyResult, IdentitySession, LegalPersonType, StoreActivation, UploadedFileInfo } from '../../types/company';
import type { UiAsyncState } from '../../types/ui';
import { ActivationStep, type StepTone } from './components/ActivationParts';
import { QrLink } from './components/QrLink';

export interface P36AStoreActivationScreenProps {
  readonly uiState: UiAsyncState;
  readonly activation: StoreActivation;
  readonly storeName: string;
  readonly verified?: boolean;
  readonly onStartIdentity: (personType: LegalPersonType, biometricConsent: boolean) => Promise<CompanyResult<IdentitySession>>;
  readonly onIdentityFinished: () => Promise<CompanyResult<StoreActivation>>;
  readonly onUploadRut: (file: UploadedFileInfo) => Promise<CompanyResult<StoreActivation>>;
  readonly onRetry: () => void;
}

const TONE: Record<ActivationStepState, StepTone> = { pending: 'pending', in_review: 'review', done: 'done' };

export function P36AStoreActivationScreen({ uiState, activation, storeName, verified = false, onStartIdentity, onIdentityFinished, onUploadRut, onRetry }: P36AStoreActivationScreenProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const responsive = useResponsive();
  const [view, setView] = useState<'steps' | 'identity'>('steps');
  const [showSteps, setShowSteps] = useState(false);
  const [personType, setPersonType] = useState<LegalPersonType>('natural');
  const [consent, setConsent] = useState(false);
  const [session, setSession] = useState<IdentitySession | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (uiState === 'loading') {
    return <View testID="p36a-loading" style={styles.content}><Skeleton height={64} /><Skeleton height={300} /></View>;
  }
  if (uiState === 'error') {
    return <ErrorState testID="p36a-error" title="No pudimos cargar la activación" message="Intenta cargarla otra vez." onRetry={onRetry} />;
  }

  const offline = uiState === 'offline';
  const ready = [true, activation.identity !== 'pending', activation.rut !== 'pending'].filter(Boolean).length;

  const uploadRut = async (): Promise<void> => {
    if (Platform.OS !== 'web') { setMessage('Por ahora el RUT se sube desde la web.'); return; }
    const file = await pickWebFile('application/pdf,image/jpeg,image/png');
    if (!file) return;
    setBusy(true);
    const result = await onUploadRut(file);
    setBusy(false);
    setMessage(result.ok ? 'Recibimos tu RUT. Lo revisamos en un día hábil.' : result.error.message);
  };

  const start = async (withQr: boolean): Promise<void> => {
    if (!consent) { setMessage('Marca la autorización para poder verificarte.'); return; }
    setBusy(true);
    const result = await onStartIdentity(personType, consent);
    setBusy(false);
    if (!result.ok) { setMessage(result.error.message); return; }
    if (withQr) { setSession(result.data); return; }
    await finishIdentity();
  };

  const finishIdentity = async (): Promise<void> => {
    setSession(null);
    const result = await onIdentityFinished();
    setView('steps');
    setMessage(result.ok ? 'Recibimos tu verificación. Te avisamos cuando Didit la confirme.' : result.error.message);
  };

  if (verified && !showSteps) {
    return (
      <View testID="p36a-verified" style={styles.content}>
        <PageHeading title={storeName} subtitle="Tienda verificada · documentos al día" />
        <SurfaceCard borderRadius={RADII.card} contentStyle={styles.steps}>
          <ActivationStep testID="p36a-done-company" index={1} tone="done" title="Datos de la empresa" detail={`NIT ${activation.nit} · ${activation.legalName}`} />
          <View style={[styles.divider, { backgroundColor: colors.divider }]} />
          <ActivationStep testID="p36a-done-identity" index={2} tone="done" title="Identidad" detail="Verificada" />
          <View style={[styles.divider, { backgroundColor: colors.divider }]} />
          <ActivationStep testID="p36a-done-rut" index={3} tone="done" title="RUT" detail="Aprobado" />
        </SurfaceCard>
        <Button testID="p36a-show-steps" variant="ghost" fullWidth label="Ver el proceso de activación" onPress={() => setShowSteps(true)} />
      </View>
    );
  }

  if (view === 'identity') {
    return (
      <View testID="p36a-identity" style={styles.content}>
        <PageHeading title="Verifica tu identidad" subtitle="La hace Didit, nuestro aliado de verificación. Toma unos 3 minutos." />
        <ChoiceChips<LegalPersonType>
          testID="p36a-person"
          label="¿Quién se verifica?"
          options={[{ id: 'natural', label: 'Persona natural' }, { id: 'legal', label: 'Persona jurídica' }]}
          value={personType}
          onChange={setPersonType}
        />
        <Text style={[typography.micro, { color: colors.textSecondary }]}>
          {personType === 'natural' ? 'Verificas tu propia identidad.' : 'Verifica la persona que figura como representante legal.'}
        </Text>
        <SurfaceCard borderRadius={RADII.card} contentStyle={styles.steps}>
          <ActivationStep testID="p36a-doc" index={1} title="Foto del documento" detail="Cédula por ambos lados, sin reflejos" />
          <View style={[styles.divider, { backgroundColor: colors.divider }]} />
          <ActivationStep testID="p36a-liveness" index={2} title="Prueba de vida" detail="Una selfie corta moviendo la cabeza" />
        </SurfaceCard>
        <CheckRow testID="p36a-consent" checked={consent} onChange={(next) => { setConsent(next); setMessage(null); }} label="Autorizo el tratamiento de mis datos biométricos solo para esta verificación." />
        <Button testID="p36a-start" fullWidth label={busy ? 'Abriendo…' : 'Empezar verificación'} disabled={offline || busy} isSubmitting={busy} onPress={() => { void start(false); }} style={styles.cta} />
        {!responsive.isMobileLayout ? (
          <Button testID="p36a-use-phone" variant="ghost" fullWidth label="Estoy en el computador: seguir en el celular" disabled={offline || busy} onPress={() => { void start(true); }} textStyle={{ color: colors.accentText }} />
        ) : null}
        <Button testID="p36a-back" variant="secondary" fullWidth label="Volver a los pasos" onPress={() => { setView('steps'); setMessage(null); }} />
        <Text accessibilityLiveRegion="polite" style={[typography.micro, styles.note, { color: colors.textSecondary }]}>{message ?? ''}</Text>

        <AccessibleModal testID="p36a-qr" visible={session !== null} placement="sheet" title="Escanea con tu celular" onClose={() => setSession(null)}>
          {session ? <QrLink url={session.url} expiresAtIso={session.expiresAtIso} /> : null}
          <Button testID="p36a-qr-done" fullWidth label="Ya terminé en el celular" onPress={() => { void finishIdentity(); }} />
          <Button testID="p36a-qr-close" variant="secondary" fullWidth label="Cerrar" onPress={() => setSession(null)} />
        </AccessibleModal>
      </View>
    );
  }

  const next = activation.identity === 'pending' ? 'identity' : activation.rut === 'pending' ? 'rut' : null;

  return (
    <View testID="p36a-content" style={styles.content}>
      {offline ? <OfflineBanner testID="p36a-offline" message="Sin conexión. Podrás seguir cuando vuelva." onRetry={onRetry} /> : null}
      <PageHeading title={storeName} subtitle={verified ? 'Ejemplo de cómo se activa una tienda nueva' : next ? 'En borrador · aún no vende' : 'En revisión · te avisamos al activarla'} />

      <View style={styles.progress}>
        <View style={styles.progressHead}>
          <Text style={[typography.bodyDense, styles.bold, { color: colors.textPrimary }]}>Activa tu tienda</Text>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>{ready} de 3 listos</Text>
        </View>
        <View
          accessibilityRole="progressbar"
          accessibilityLabel="Avance de la activación"
          accessibilityValue={{ min: 0, max: 3, now: ready }}
          style={[styles.bar, { backgroundColor: colors.bgSubtle, borderColor: colors.divider }]}
        >
          <ProgressFill percent={(ready / 3) * 100} style={[styles.fill, { backgroundColor: colors.accentBg }]} />
        </View>
      </View>

      <SurfaceCard borderRadius={RADII.card} contentStyle={styles.steps}>
        <ActivationStep testID="p36a-step-company" index={1} tone="done" title="Datos de la empresa" detail={`NIT ${activation.nit} · ${activation.legalName}, tomado del RUES`} />
        <View style={[styles.divider, { backgroundColor: colors.divider }]} />
        <ActivationStep
          testID="p36a-step-identity"
          index={2}
          tone={TONE[activation.identity]}
          title="Identidad"
          detail={activation.identity === 'pending' ? 'Foto del documento y una selfie corta' : 'Didit está revisando tu verificación'}
          onPress={activation.identity === 'pending' && !offline ? () => { setView('identity'); setMessage(null); } : undefined}
        />
        <View style={[styles.divider, { backgroundColor: colors.divider }]} />
        <ActivationStep
          testID="p36a-step-rut"
          index={3}
          tone={TONE[activation.rut]}
          title="RUT"
          detail={activation.rutFileName ?? 'PDF, JPG o PNG de máximo 5 MB'}
          onPress={activation.rut === 'pending' && !offline ? () => { void uploadRut(); } : undefined}
        />
        <View style={[styles.divider, { backgroundColor: colors.divider }]} />
        <ActivationStep testID="p36a-step-bank" index={4} tone="later" title="Cuenta bancaria" detail="La pedimos en tu primer retiro" />
      </SurfaceCard>

      {next ? (
        <Button
          testID="p36a-next"
          fullWidth
          label={next === 'identity' ? 'Verificar identidad' : busy ? 'Subiendo…' : 'Subir RUT'}
          disabled={offline || busy}
          isSubmitting={busy}
          onPress={() => { if (next === 'identity') { setView('identity'); setMessage(null); } else void uploadRut(); }}
          style={styles.cta}
        />
      ) : null}
      <Text accessibilityLiveRegion="polite" style={[typography.micro, styles.note, { color: colors.textSecondary }]}>
        {message ?? 'Tus documentos se guardan cifrados. Solo los revisa el equipo de ZENVU.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: SPACING[3] },
  progress: { gap: 8 },
  progressHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  bar: { height: 8, borderRadius: RADII.pill, borderWidth: 1, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: RADII.pill },
  steps: { paddingHorizontal: 14, paddingVertical: 2 },
  divider: { height: StyleSheet.hairlineWidth },
  bold: { fontWeight: '700' },
  cta: { minHeight: 50 },
  note: { textAlign: 'center' },
});
