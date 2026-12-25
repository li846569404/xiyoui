export function useResponsiveTable() {
  const { width } = useWindowSize();
  const primaryFixed = computed(() => width.value > 768 ? 'left' : false);
  const actionFixed = computed(() => width.value > 768 ? 'right' : false);
  return { primaryFixed, actionFixed };
}
