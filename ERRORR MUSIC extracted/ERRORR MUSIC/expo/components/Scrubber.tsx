import { useRef, useState } from "react";
import { View, type GestureResponderEvent, type ViewInstance } from "react-native";

import { tick } from "@/lib/haptics";

/** A bar to drag: `value` is 0–1. `onChange` follows the finger; `onCommit` fires when it lifts. */
export function Scrubber({
  value,
  onChange,
  onCommit,
  label,
  valueText,
}: {
  value: number;
  onChange?: (value: number) => void;
  onCommit?: (value: number) => void;
  label: string;
  valueText?: string;
}) {
  const ref = useRef<ViewInstance>(null);
  const box = useRef({ x: 0, width: 1 });
  const [drag, setDrag] = useState<number | null>(null);
  const shown = Math.min(1, Math.max(0, drag ?? value));

  const measure = () => ref.current?.measureInWindow((x, _y, width) => (box.current = { x, width: width || 1 }));
  const at = (e: GestureResponderEvent) =>
    Math.min(1, Math.max(0, (e.nativeEvent.pageX - box.current.x) / box.current.width));
  const move = (e: GestureResponderEvent) => {
    const v = at(e);
    setDrag(v);
    onChange?.(v);
  };
  const step = (by: number) => {
    const v = Math.min(1, Math.max(0, value + by));
    onChange?.(v);
    onCommit?.(v);
  };

  return (
    <View
      ref={ref}
      onLayout={measure}
      style={{ minHeight: 44, justifyContent: "center" }}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: valueText ?? `${Math.round(shown * 100)}%` }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => step(e.nativeEvent.actionName === "increment" ? 0.05 : -0.05)}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(e) => {
        measure();
        tick();
        move(e);
      }}
      onResponderMove={move}
      onResponderRelease={(e) => {
        const v = at(e);
        setDrag(null);
        onChange?.(v);
        onCommit?.(v);
      }}
      onResponderTerminate={() => setDrag(null)}
    >
      <View className="h-1 overflow-hidden rounded-full bg-foreground/15" pointerEvents="none">
        <View className="h-1 rounded-full bg-foreground" style={{ width: `${shown * 100}%` }} />
      </View>
      <View
        pointerEvents="none"
        className="absolute rounded-full bg-foreground"
        style={{
          width: drag === null ? 12 : 18,
          height: drag === null ? 12 : 18,
          left: `${shown * 100}%`,
          marginLeft: drag === null ? -6 : -9,
        }}
      />
    </View>
  );
}
