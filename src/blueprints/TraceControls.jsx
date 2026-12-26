import { HelpHint } from './HelpHint.jsx';
import { NumberField } from './NumberField.jsx';
import { OptionButtons } from './OptionButtons.jsx';
import { VisualChoices } from './VisualChoices.jsx';
import { circulationTypes, circulationStyle } from './circulation.js';
export function TraceControls({ value, onChange, showType = true, colony = false }) {
  const circulation = Object.hasOwn(circulationTypes, value.traceType || ''),
    style = circulationStyle(value);
  return (
    <fieldset>
      <legend>Traçado</legend>
      {showType && (
        <VisualChoices
          label="Tipo de traçado"
          kind="trace"
          value={value.traceType || 'rail'}
          onChange={(type) => onChange('traceType', type)}
          options={[
            ...Object.entries(circulationTypes),
            ['hazardLine', 'Faixa de segurança'],
            ['walkwayLine', 'Faixa de circulação'],
            ['bootTrail', 'Trilha de pegadas'],
            ['bloodDrag', 'Sangue · arrasto'],
            ['river', 'Rio'],
            ['pipe', 'Tubulação'],
            ['cable', 'Fiação'],
            ['cableTray', 'Eletrocalha'],
            ['rail', 'Trilhos'],
            ['fence', 'Cerca de curral'],
            ['belt', 'Esteira transportadora'],
            ['rollerBelt', 'Transportador de roletes'],
            ['coveredBelt', 'Esteira coberta'],
            ['talus', 'Talude'],
            ['cliff', 'Penhasco'],
            ['canyon', 'Cânion'],
            ['ledge', 'Borda de desnível'],
            ['channel', 'Canaleta com tampas'],
            ['gratedChannel', 'Canaleta gradeada'],
          ]}
        />
      )}
      <label>
        <input
          type="checkbox"
          checked={!!value.rounded}
          onChange={(e) => onChange('rounded', e.target.checked)}
        />
        Arredondar curvas
      </label>
      {value.traceType === 'bootTrail' && (
        <label>Distância entre passos (m)
          <NumberField min=".25" max="10" step=".05" value={value.repeatSpacing || .65}
            onChange={e => onChange('repeatSpacing', Number(e.target.value))} />
        </label>
      )}
      {value.traceType === 'bloodDrag' && (
        <p>O primeiro ponto forma a poça. O arrasto afina até o último ponto.</p>
      )}
      {value.traceType === 'road' && (
        <label>
          Calçadas automáticas (m por lado)
          <NumberField
            min="0"
            max="20"
            step=".25"
            value={value.sidewalkWidth || 0}
            onChange={(e) => onChange('sidewalkWidth', Number(e.target.value))}
          />
        </label>
      )}
      {circulation && (
        <>
          <OptionButtons
            label="Bordas"
            value={style.edge}
            onChange={(v) => onChange('edge', v)}
            options={[
              ['none', 'Sem borda'],
              ['line', 'Simples'],
              ['curb', 'Meio-fio'],
            ]}
          />
          {value.traceType !== 'road' && (
            <OptionButtons
              label="Acabamento"
              value={style.finish}
              onChange={(v) => onChange('surface', v)}
              options={[
                ['smooth', 'Liso'],
                ['slabs', 'Placas'],
              ]}
            />
          )}
          {value.traceType === 'road' && (
            <label>
              <input
                type="checkbox"
                checked={style.markings}
                onChange={(e) => onChange('markings', e.target.checked)}
              />
              Faixa central tracejada
            </label>
          )}
        </>
      )}
      {['ledge', 'talus', 'cliff'].includes(value.traceType) && (
        <OptionButtons
          label="Lado baixo"
          value={value.side || 1}
          onChange={(side) => onChange('side', side)}
          options={[
            [1, 'Direita'],
            [-1, 'Esquerda'],
          ]}
        />
      )}

      {['hazardLine', 'walkwayLine'].includes(value.traceType) && (
        <>
          <OptionButtons
            label="Cor"
            value={value.signageColor || 'amber'}
            onChange={(v) => onChange('signageColor', v)}
            options={[
              ['amber', 'Âmbar'],
              ['green', 'Verde'],
            ]}
          />
        </>
      )}

      <HelpHint label="Como desenhar">
        {['fence', 'belt', 'rollerBelt', 'coveredBelt'].includes(value.traceType) ? (
          <p>
            {value.traceType === 'fence'
              ? 'No Foundry, bloqueia movimento e permite visão. Alinhe um portão de curral sobre um trecho reto para criar uma porta; ele precisa caber inteiro no trecho.'
              : 'Esteira decorativa. Use curvas suaves; motores e pontos de transferência permanecem assets separados.'}
          </p>
        ) : (
          <p>
            Clique para marcar pontos; Enter conclui e Escape cancela. Após selecionar, ajuste os
            vértices. Caminhos, calçadas e ruas se unem quando se cruzam no mesmo nível. Os traçados
            decorativos ficam em Equipamentos e não criam paredes.
          </p>
        )}
      </HelpHint>
      {['fence', 'belt', 'rollerBelt', 'coveredBelt'].includes(value.traceType) && (
        <label>
          {value.traceType === 'fence'
            ? 'Espaçamento dos postes (m)'
            : 'Espaçamento dos módulos (m)'}
          <NumberField
            min=".25"
            max="10"
            step=".25"
            value={
              value.repeatSpacing ||
              { fence: 0.96, belt: 0.3, rollerBelt: 0.25, coveredBelt: 1 }[value.traceType]
            }
            onChange={(e) => onChange('repeatSpacing', Number(e.target.value))}
          />
        </label>
      )}
    </fieldset>
  );
}
