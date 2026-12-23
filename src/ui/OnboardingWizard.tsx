import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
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
import ImageIcon from '@mui/icons-material/Image';
import { browserTextMeasurer } from '../canvas/measure';
import { FONTS } from '../fonts';
import { composePanel, TEXT_LINE_HEIGHT } from '../model/composition';
import {
  DEFAULT_FONT_FAMILY,
  DEFAULT_PANEL_HEIGHT,
  DEFAULT_PANEL_WIDTH,
  type Align,
  type FontWeight
} from '../model/project';
import type { WizardComposition } from '../state/context';

const STEPS = ['Texto', 'Imagen', 'Listo'];

const PREVIEW_WIDTH = 320;
const PREVIEW_SCALE = PREVIEW_WIDTH / DEFAULT_PANEL_WIDTH;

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

interface WizardBodyProps {
  onClose: () => void;
  onCreate: (input: WizardComposition) => Promise<void>;
}

function WizardBody({ onClose, onCreate }: WizardBodyProps) {
  const [step, setStep] = useState(0);
  const [text, setText] = useState('');
  const [fontFamily, setFontFamily] = useState(DEFAULT_FONT_FAMILY);
  const [fontWeight, setFontWeight] = useState<FontWeight>(400);
  const [align, setAlign] = useState<Align>('left');
  const [wantsImage, setWantsImage] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [naturalSize, setNaturalSize] = useState<{ naturalWidth: number; naturalHeight: number } | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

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
          image: naturalSize
        },
        browserTextMeasurer
      ),
    [text, fontFamily, fontWeight, align, naturalSize]
  );

  const handleCreate = useCallback(async () => {
    setBusy(true);
    try {
      await onCreate({
        text: text.trim(),
        fontFamily,
        fontWeight,
        align,
        imageFile
      });
      onClose();
    } finally {
      setBusy(false);
    }
  }, [onCreate, onClose, text, fontFamily, fontWeight, align, imageFile]);

  const canContinue =
    step === 0 ? text.trim().length > 0 : step === 1 ? !wantsImage || imageFile !== null : true;

  const preview = (
    <Box sx={{ width: PREVIEW_WIDTH, maxWidth: '100%', mx: 'auto' }}>
      <Box
        sx={{
          position: 'relative',
          width: PREVIEW_WIDTH,
          height: PREVIEW_WIDTH * (DEFAULT_PANEL_HEIGHT / DEFAULT_PANEL_WIDTH),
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
            transform: 'scale(' + PREVIEW_SCALE + ')',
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
        <Typography variant="h3" sx={{ fontSize: 17, fontWeight: 700 }}>
          Asistente de panel
        </Typography>
        <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
          Escribe el texto, elige si quieres una imagen y el panel se arma solo.
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Stepper activeStep={step} sx={{ py: 2, mb: 1 }}>
          {STEPS.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 320px' },
            gap: 3,
            alignItems: 'start'
          }}
        >
          <Box>
            {step === 0 && (
              <Stack spacing={2}>
                <TextField
                  label="Texto del panel"
                  size="small"
                  multiline
                  minRows={3}
                  autoFocus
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
                  sx={{ '& .MuiToggleButtonGroup-grouped': toggleSx }}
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
                  sx={{ '& .MuiToggleButtonGroup-grouped': toggleSx }}
                >
                  <ToggleButton value="left">Izquierda</ToggleButton>
                  <ToggleButton value="center">Centro</ToggleButton>
                  <ToggleButton value="right">Derecha</ToggleButton>
                </ToggleButtonGroup>
              </Stack>
            )}

            {step === 1 && (
              <Stack spacing={2}>
                <Typography sx={{ fontSize: 13 }}>
                  ¿Quieres usar una imagen en el panel? Colocada a la izquierda y el texto a su
                  derecha, ajustando el tamaño para que todo encaje.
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
                    variant="outlined"
                    onClick={() => {
                      setWantsImage(false);
                      handleImageChange(null);
                      setStep(2);
                    }}
                    data-testid="wizard-image-no"
                  >
                    No, solo texto
                  </Button>
                </Stack>
                {wantsImage && (
                  <Stack spacing={1} sx={{ alignItems: 'flex-start' }}>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<ImageIcon />}
                      onClick={() => imageInputRef.current?.click()}
                      data-testid="wizard-image-pick"
                    >
                      Elegir imagen
                    </Button>
                    <input
                      ref={imageInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      hidden
                      data-testid="wizard-image-input"
                      onChange={(event) => {
                        handleImageChange(event.target.files?.[0] ?? null);
                        event.target.value = '';
                      }}
                    />
                    {imageFile && (
                      <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                        {imageFile.name}
                      </Typography>
                    )}
                  </Stack>
                )}
              </Stack>
            )}

            {step === 2 && (
              <Stack spacing={1.5}>
                <Typography sx={{ fontSize: 13 }}>
                  Todo listo. El panel usara {DEFAULT_PANEL_WIDTH}x{DEFAULT_PANEL_HEIGHT} px.
                </Typography>
                <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                  {imageFile
                    ? 'La imagen quedara a la izquierda y el texto a la derecha.'
                    : 'El texto ocupara todo el panel.'}
                </Typography>
              </Stack>
            )}
          </Box>

          {preview}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button size="small" onClick={onClose} data-testid="wizard-skip" sx={{ mr: 'auto' }}>
          Ahora no
        </Button>
        {step > 0 && (
          <Button size="small" onClick={() => setStep(step - 1)} data-testid="wizard-back">
            Atras
          </Button>
        )}
        {step < 2 ? (
          <Button
            variant="contained"
            size="small"
            disabled={!canContinue}
            onClick={() => setStep(step + 1)}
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
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth data-testid="wizard">
      {open && <WizardBody onClose={onClose} onCreate={onCreate} />}
    </Dialog>
  );
}
