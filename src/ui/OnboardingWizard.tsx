import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import LinearProgress from '@mui/material/LinearProgress';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import ImageIcon from '@mui/icons-material/Image';
import { ESCUDO_URL, loadEscudoFile } from '../brand';
import { browserTextMeasurer } from '../canvas/measure';
import { FONTS } from '../fonts';
import { composePanel, TEXT_LINE_HEIGHT, type ImagePlacement } from '../model/composition';
import {
  DEFAULT_FONT_FAMILY,
  DEFAULT_PANEL_HEIGHT,
  DEFAULT_PANEL_WIDTH,
  type Align,
  type FontWeight
} from '../model/project';
import type { WizardComposition } from '../state/context';
import { TEAL } from '../theme';

type WizardStep = 'text' | 'image' | 'placement' | 'done';
type ImageSource = 'file' | 'escudo';

const STEP_LABELS: Record<WizardStep, string> = {
  text: 'Texto',
  image: 'Imagen',
  placement: 'Colocacion',
  done: 'Listo'
};

const PLACEMENT_LABELS: Record<ImagePlacement, string> = {
  left: 'Izquierda',
  right: 'Derecha',
  top: 'Arriba',
  bottom: 'Abajo'
};

const PLACEMENT_DESCRIPTIONS: Record<ImagePlacement, string> = {
  left: 'La imagen quedara a la izquierda y el texto a su derecha.',
  right: 'La imagen quedara a la derecha y el texto a su izquierda.',
  top: 'La imagen quedara arriba y el texto debajo.',
  bottom: 'La imagen quedara abajo y el texto encima.'
};

const PREVIEW_WIDTH = 320;
const PREVIEW_MIN_WIDTH = 160;

const toggleSx = {
  borderRadius: 0,
  border: '1px solid',
  borderColor: 'divider',
  fontSize: 11,
  fontWeight: 500,
  padding: '4px 10px',
  color: 'text.secondary',
  '&.Mui-selected': {
    backgroundColor: 'primary.main',
    color: 'primary.contrastText',
    '&:hover': { backgroundColor: 'primary.main' }
  }
};

const labelSx = {
  fontSize: 11,
  letterSpacing: '.14em',
  textTransform: 'uppercase',
  color: 'text.secondary',
  mb: 0.5
};

export interface OnboardingWizardProps {
  open: boolean;
  onClose: () => void;
  onCreate: (input: WizardComposition) => Promise<void>;
}

/** Altura que el teclado del movil tapa, para dejar las acciones siempre visibles. */
function useKeyboardInset(): number {
  const [inset, setInset] = useState(0);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) {
      return;
    }
    const update = () => {
      const hidden = window.innerHeight - viewport.height - viewport.offsetTop;
      setInset(Math.max(0, Math.round(hidden)));
    };
    update();
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
    };
  }, []);

  return inset;
}

interface WizardBodyProps {
  onClose: () => void;
  onCreate: (input: WizardComposition) => Promise<void>;
}

function WizardBody({ onClose, onCreate }: WizardBodyProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [text, setText] = useState('');
  const [fontFamily, setFontFamily] = useState(DEFAULT_FONT_FAMILY);
  const [fontWeight, setFontWeight] = useState<FontWeight>(400);
  const [align, setAlign] = useState<Align>('left');
  const [wantsImage, setWantsImage] = useState(false);
  const [imageSource, setImageSource] = useState<ImageSource | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [naturalSize, setNaturalSize] = useState<{ naturalWidth: number; naturalHeight: number } | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [placement, setPlacement] = useState<ImagePlacement>('left');
  const [imageError, setImageError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const [previewWidth, setPreviewWidth] = useState(PREVIEW_WIDTH);
  const theme = useTheme();
  const compact = useMediaQuery(theme.breakpoints.down('sm'));

  // La vista previa se mide en tiempo real para que nunca desborde el dialogo.
  useEffect(() => {
    const element = previewRef.current;
    if (!element) {
      return;
    }
    const update = () => {
      const available = Math.floor(element.clientWidth);
      if (available > 0) {
        setPreviewWidth(Math.max(PREVIEW_MIN_WIDTH, Math.min(PREVIEW_WIDTH, available)));
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const hasImage = wantsImage && imageFile !== null;

  const steps = useMemo<WizardStep[]>(
    () => ['text', 'image', ...(hasImage ? (['placement'] as WizardStep[]) : []), 'done'],
    [hasImage]
  );
  const step = steps[Math.min(stepIndex, steps.length - 1)];
  const isLastStep = step === 'done';

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleImageChange = useCallback((file: File | null) => {
    setImageFile(file);
    setNaturalSize(null);
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    void createImageBitmap(file, { imageOrientation: 'from-image' })
      .then((bitmap) => {
        setNaturalSize({ naturalWidth: bitmap.width, naturalHeight: bitmap.height });
        bitmap.close();
      })
      .catch(() => {
        setNaturalSize(null);
      });
  }, []);

  const handlePickEscudo = useCallback(async () => {
    setImageError(null);
    try {
      const file = await loadEscudoFile();
      setImageSource('escudo');
      handleImageChange(file);
    } catch {
      setImageError('No se pudo cargar el escudo de Marbella.');
    }
  }, [handleImageChange]);

  const handleNoImage = useCallback(() => {
    setWantsImage(false);
    setImageSource(null);
    handleImageChange(null);
    setStepIndex(hasImage ? steps.length - 2 : steps.length - 1);
  }, [handleImageChange, hasImage, steps.length]);

  const composition = useMemo(
    () =>
      composePanel(
        {
          canvas: {
            width: DEFAULT_PANEL_WIDTH,
            height: DEFAULT_PANEL_HEIGHT,
            background: '#ffffff'
          },
          text,
          font: { family: fontFamily, weight: fontWeight },
          align,
          image: naturalSize,
          imagePlacement: placement
        },
        browserTextMeasurer
      ),
    [text, fontFamily, fontWeight, align, naturalSize, placement]
  );

  const handleCreate = useCallback(async () => {
    setBusy(true);
    try {
      await onCreate({
        text: text.trim(),
        fontFamily,
        fontWeight,
        align,
        imageFile,
        imagePlacement: placement
      });
      onClose();
    } finally {
      setBusy(false);
    }
  }, [onCreate, onClose, text, fontFamily, fontWeight, align, imageFile, placement]);

  const canContinue =
    step === 'text'
      ? text.trim().length > 0
      : step === 'image'
        ? !wantsImage || imageFile !== null
        : true;

  const previewScale = previewWidth / DEFAULT_PANEL_WIDTH;

  const preview = (
    <Box ref={previewRef} sx={{ width: '100%', maxWidth: PREVIEW_WIDTH, mx: 'auto', minWidth: 0 }}>
      <Box
        sx={{
          position: 'relative',
          width: previewWidth,
          height: Math.round(previewWidth * (DEFAULT_PANEL_HEIGHT / DEFAULT_PANEL_WIDTH)),
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: '#ffffff',
          overflow: 'hidden'
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: DEFAULT_PANEL_WIDTH,
            height: DEFAULT_PANEL_HEIGHT,
            transform: 'scale(' + previewScale + ')',
            transformOrigin: 'top left'
          }}
        >
          {composition.image && previewUrl && (
            <img
              src={previewUrl}
              alt=""
              style={{
                position: 'absolute',
                left: composition.image.x,
                top: composition.image.y,
                width: composition.image.width,
                height: composition.image.height,
                objectFit: 'fill'
              }}
            />
          )}
          <Box
            sx={{
              position: 'absolute',
              left: composition.text.x,
              top: composition.text.y,
              width: composition.text.width,
              fontFamily: '"' + fontFamily + '", sans-serif',
              fontSize: composition.text.fontSize,
              fontWeight,
              lineHeight: TEXT_LINE_HEIGHT,
              textAlign: align,
              color: '#000000',
              whiteSpace: 'pre-wrap'
            }}
          >
            {composition.text.lines.join('\n')}
          </Box>
        </Box>
      </Box>
      <Typography sx={{ fontSize: 11, color: 'text.secondary', mt: 0.75, textAlign: 'center' }}>
        PANEL {DEFAULT_PANEL_WIDTH}x{DEFAULT_PANEL_HEIGHT} · texto a {composition.text.fontSize} px
      </Typography>
    </Box>
  );

  return (
    <>
      <DialogTitle sx={{ pb: 0 }}>
        <Typography variant="h3" component="span" sx={{ fontSize: 17, fontWeight: 700 }}>
          Asistente de panel
        </Typography>
        <Typography component="span" sx={{ fontSize: 12, color: 'text.secondary', display: 'block' }}>
          Escribe el texto, elige la imagen y donde colocarla, y el panel se arma solo.
        </Typography>
      </DialogTitle>
      <DialogContent sx={{ px: { xs: 2, md: 3 } }}>
        {compact ? (
          <Box sx={{ pt: 1.5, pb: 1 }}>
            <Typography
              sx={{
                fontSize: 11,
                letterSpacing: '.14em',
                textTransform: 'uppercase',
                color: 'text.secondary'
              }}
            >
              Paso {stepIndex + 1} de {steps.length} · {STEP_LABELS[step]}
            </Typography>
            <LinearProgress
              variant="determinate"
              value={((stepIndex + 1) / steps.length) * 100}
              sx={{
                mt: 1,
                height: 3,
                borderRadius: 0,
                backgroundColor: 'rgba(20,24,28,.12)',
                '& .MuiLinearProgress-bar': { backgroundColor: TEAL }
              }}
            />
          </Box>
        ) : (
          <Stepper activeStep={stepIndex} sx={{ py: 2, mb: 1 }}>
            {steps.map((item) => (
              <Step key={item}>
                <StepLabel>{STEP_LABELS[item]}</StepLabel>
              </Step>
            ))}
          </Stepper>
        )}

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 320px' },
            gap: 3,
            alignItems: 'start'
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            {step === 'text' && (
              <Stack spacing={2}>
                <TextField
                  label="Texto del panel"
                  size="small"
                  multiline
                  minRows={3}
                  autoFocus={!compact}
                  value={text}
                  placeholder="Escribe aqui el texto del panel"
                  onChange={(event) => setText(event.target.value)}
                  slotProps={{ htmlInput: { 'data-testid': 'wizard-text' } as never }}
                />
                <Box>
                  <Typography sx={labelSx}>Fuente</Typography>
                  <Select
                    size="small"
                    value={fontFamily}
                    displayEmpty
                    onChange={(event) => setFontFamily(String(event.target.value))}
                    data-testid="wizard-font"
                    sx={{ fontSize: 13, minWidth: 200 }}
                  >
                    {FONTS.map((font) => (
                      <MenuItem
                        key={font.id}
                        value={font.family}
                        sx={{ fontFamily: font.family, fontSize: 14 }}
                      >
                        {font.label}
                      </MenuItem>
                    ))}
                  </Select>
                </Box>
                <ToggleButtonGroup
                  exclusive
                  size="small"
                  value={fontWeight}
                  onChange={(_event, value: FontWeight | null) => {
                    if (value) {
                      setFontWeight(value);
                    }
                  }}
                  data-testid="wizard-weight"
                  sx={{ flexWrap: 'wrap', '& .MuiToggleButtonGroup-grouped': toggleSx }}
                >
                  <ToggleButton value={400}>Normal</ToggleButton>
                  <ToggleButton value={700}>Negrita</ToggleButton>
                </ToggleButtonGroup>
                <ToggleButtonGroup
                  exclusive
                  size="small"
                  value={align}
                  onChange={(_event, value: Align | null) => {
                    if (value) {
                      setAlign(value);
                    }
                  }}
                  data-testid="wizard-align"
                  sx={{ flexWrap: 'wrap', '& .MuiToggleButtonGroup-grouped': toggleSx }}
                >
                  <ToggleButton value="left">Izquierda</ToggleButton>
                  <ToggleButton value="center">Centro</ToggleButton>
                  <ToggleButton value="right">Derecha</ToggleButton>
                </ToggleButtonGroup>
              </Stack>
            )}

            {step === 'image' && (
              <Stack spacing={2}>
                <Typography sx={{ fontSize: 13 }}>
                  ¿Quieres usar una imagen en el panel? Elige de donde sale y despues donde se
                  coloca.
                </Typography>
                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
                  <Button
                    variant={wantsImage ? 'contained' : 'outlined'}
                    onClick={() => setWantsImage(true)}
                    data-testid="wizard-image-yes"
                  >
                    Si, con imagen
                  </Button>
                  <Button
                    variant={wantsImage ? 'outlined' : 'contained'}
                    onClick={handleNoImage}
                    data-testid="wizard-image-no"
                  >
                    No, solo texto
                  </Button>
                </Stack>
                {wantsImage && (
                  <Stack spacing={1.5} sx={{ alignItems: 'flex-start' }}>
                    <Typography sx={labelSx}>Origen de la imagen</Typography>
                    <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
                      <Button
                        variant={imageSource === 'file' ? 'contained' : 'outlined'}
                        size="small"
                        startIcon={<ImageIcon />}
                        onClick={() => imageInputRef.current?.click()}
                        data-testid="wizard-image-pick"
                      >
                        Elegir imagen
                      </Button>
                      <Button
                        variant={imageSource === 'escudo' ? 'contained' : 'outlined'}
                        size="small"
                        onClick={() => void handlePickEscudo()}
                        data-testid="wizard-image-escudo"
                      >
                        Escudo de Marbella
                      </Button>
                    </Stack>
                    <input
                      ref={imageInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      hidden
                      data-testid="wizard-image-input"
                      onChange={(event) => {
                        const file = event.target.files?.[0] ?? null;
                        if (file) {
                          setImageSource('file');
                          setImageError(null);
                        }
                        handleImageChange(file);
                        event.target.value = '';
                      }}
                    />
                    {imageError && (
                      <Typography sx={{ fontSize: 12, color: 'error.main' }}>{imageError}</Typography>
                    )}
                    {imageFile && (
                      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                        <Box
                          component="img"
                          src={imageSource === 'escudo' ? ESCUDO_URL : previewUrl ?? ''}
                          alt=""
                          sx={{
                            width: 40,
                            height: 40,
                            objectFit: 'contain',
                            border: '1px solid',
                            borderColor: 'divider',
                            bgcolor: '#ffffff'
                          }}
                        />
                        <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                          {imageFile.name}
                        </Typography>
                      </Stack>
                    )}
                  </Stack>
                )}
              </Stack>
            )}

            {step === 'placement' && (
              <Stack spacing={2}>
                <Typography sx={{ fontSize: 13 }}>
                  ¿Donde colocamos la imagen? El texto ocupa el espacio restante.
                </Typography>
                <ToggleButtonGroup
                  exclusive
                  size="small"
                  value={placement}
                  onChange={(_event, value: ImagePlacement | null) => {
                    if (value) {
                      setPlacement(value);
                    }
                  }}
                  data-testid="wizard-placement"
                  sx={{ flexWrap: 'wrap', '& .MuiToggleButtonGroup-grouped': toggleSx }}
                >
                  <ToggleButton value="left" data-testid="wizard-placement-left">
                    {PLACEMENT_LABELS.left}
                  </ToggleButton>
                  <ToggleButton value="right" data-testid="wizard-placement-right">
                    {PLACEMENT_LABELS.right}
                  </ToggleButton>
                  <ToggleButton value="top" data-testid="wizard-placement-top">
                    {PLACEMENT_LABELS.top}
                  </ToggleButton>
                  <ToggleButton value="bottom" data-testid="wizard-placement-bottom">
                    {PLACEMENT_LABELS.bottom}
                  </ToggleButton>
                </ToggleButtonGroup>
              </Stack>
            )}

            {step === 'done' && (
              <Stack spacing={1.5}>
                <Typography sx={{ fontSize: 13 }}>
                  Todo listo. El panel usara {DEFAULT_PANEL_WIDTH}x{DEFAULT_PANEL_HEIGHT} px.
                </Typography>
                <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                  {hasImage
                    ? PLACEMENT_DESCRIPTIONS[placement]
                    : 'El texto ocupara todo el panel.'}
                </Typography>
              </Stack>
            )}
          </Box>

          {preview}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: { xs: 'calc(8px + env(safe-area-inset-bottom))', md: 2 } }}>
        <Button size="small" onClick={onClose} data-testid="wizard-skip" sx={{ mr: 'auto' }}>
          Ahora no
        </Button>
        {stepIndex > 0 && (
          <Button size="small" onClick={() => setStepIndex(stepIndex - 1)} data-testid="wizard-back">
            Atras
          </Button>
        )}
        {!isLastStep ? (
          <Button
            variant="contained"
            size="small"
            disabled={!canContinue}
            onClick={() => setStepIndex(Math.min(stepIndex + 1, steps.length - 1))}
            data-testid="wizard-next"
          >
            Continuar
          </Button>
        ) : (
          <Button
            variant="contained"
            size="small"
            disabled={busy}
            onClick={() => void handleCreate()}
            data-testid="wizard-create"
          >
            Crear panel
          </Button>
        )}
      </DialogActions>
    </>
  );
}

export function OnboardingWizard({ open, onClose, onCreate }: OnboardingWizardProps) {
  const keyboardInset = useKeyboardInset();
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      fullScreen={fullScreen}
      data-testid="wizard"
      slotProps={{
        paper: {
          sx: {
            paddingBottom: keyboardInset > 0 ? `${keyboardInset}px` : undefined,
            transition: 'padding-bottom .15s ease-out'
          }
        }
      }}
    >
      {open && <WizardBody onClose={onClose} onCreate={onCreate} />}
    </Dialog>
  );
}
