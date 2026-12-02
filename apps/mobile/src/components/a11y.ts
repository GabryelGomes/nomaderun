/**
 * Estado de rádio (e de caixa de seleção) que também chega à web. O react-native-web não converte mais o
 * `accessibilityState` em `aria-checked`, e o Espaço só ativa botões: num rádio, só o Enter marcava
 * (6ª bateria, DF14). Usar junto do `accessibilityRole` e do `accessibilityState` de sempre (leitor de tela nativo).
 */
type KeyLike = { key?: string; nativeEvent?: { key?: string }; preventDefault?: () => void };

export function checkedA11y(checked: boolean, onSelect?: () => void) {
  const web = process.env.EXPO_OS === 'web' && onSelect;
  return {
    'aria-checked': checked,
    ...(web
      ? {
          onKeyDown: (e: KeyLike) => {
            if ((e.key ?? e.nativeEvent?.key) !== ' ') return;
            e.preventDefault?.();
            onSelect();
          },
        }
      : {}),
  };
}
