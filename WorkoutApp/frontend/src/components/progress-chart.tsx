import { useId, useState } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Stop,
  Text as SvgText,
} from 'react-native-svg';

import { useTranslation } from '@/context/language-context';
import { useAppTheme } from '@/context/theme-context';
import {
  formatVolume,
  type ProgressPoint,
} from '@/utils/progress';

const GRID_LINES = 4;

type Props = {
  points: ProgressPoint[];
  height: number;
  /** Show axis labels, grid lines and tappable points (Stats screen). */
  detailed?: boolean;
  selectedIndex?: number | null;
  onSelectPoint?: (index: number) => void;
};

export default function ProgressChart({
  points,
  height,
  detailed = false,
  selectedIndex = null,
  onSelectPoint,
}: Props) {
  const { theme } = useAppTheme();
  const { t, formatShortDate } = useTranslation();
  const [width, setWidth] = useState(0);
  // SVG ids are global on web, so every chart needs its own gradient id.
  const gradientId = `progress-fill-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  function handleLayout(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width);
  }

  if (points.length < 2) {
    return (
      <View style={[styles.empty, { height, borderColor: theme.border }]}>
        <Text style={[styles.emptyText, { color: theme.muted }]}>
          {t('progress.empty')}
        </Text>
      </View>
    );
  }

  // Space around the plot area (labels need room in the detailed chart).
  const padding = detailed
    ? { top: 16, right: 12, bottom: 24, left: 40 }
    : { top: 8, right: 6, bottom: 4, left: 6 };
  const plotWidth = Math.max(width - padding.left - padding.right, 0);
  const plotHeight = height - padding.top - padding.bottom;

  // Y range with a little headroom, never below zero.
  const values = points.map((p) => p.value);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const spread = rawMax - rawMin || Math.max(rawMax, 1);
  const minY = Math.max(0, rawMin - spread * 0.15);
  const maxY = rawMax + spread * 0.15;

  const x = (index: number) =>
    padding.left + (index / (points.length - 1)) * plotWidth;
  const y = (value: number) =>
    padding.top + (1 - (value - minY) / (maxY - minY)) * plotHeight;

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(p.value)}`)
    .join(' ');
  const bottom = padding.top + plotHeight;
  const areaPath = `${linePath} L${x(points.length - 1)},${bottom} L${x(0)},${bottom} Z`;

  const gridValues = Array.from(
    { length: GRID_LINES + 1 },
    (_, i) => minY + ((maxY - minY) * i) / GRID_LINES
  );
  // First, middle and last date on the X axis.
  const dateLabelIndexes = [
    ...new Set([0, Math.floor((points.length - 1) / 2), points.length - 1]),
  ];

  return (
    <View style={{ height }} onLayout={handleLayout}>
      {width > 0 && (
        <Svg width={width} height={height}>
          <Defs>
            <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={theme.primary} stopOpacity={0.3} />
              <Stop offset="1" stopColor={theme.primary} stopOpacity={0} />
            </LinearGradient>
          </Defs>

          {detailed &&
            gridValues.map((value) => (
              <Line
                key={`grid-${value}`}
                x1={padding.left}
                x2={width - padding.right}
                y1={y(value)}
                y2={y(value)}
                stroke={theme.border}
                strokeWidth={1}
              />
            ))}

          {detailed &&
            gridValues.map((value) => (
              <SvgText
                key={`label-${value}`}
                x={padding.left - 6}
                y={y(value) + 4}
                fontSize={10}
                fill={theme.muted}
                textAnchor="end"
              >
                {formatVolume(value)}
              </SvgText>
            ))}

          {detailed &&
            dateLabelIndexes.map((index) => (
              <SvgText
                key={`date-${index}`}
                x={x(index)}
                y={height - 6}
                fontSize={10}
                fill={theme.muted}
                textAnchor={
                  index === 0
                    ? 'start'
                    : index === points.length - 1
                      ? 'end'
                      : 'middle'
                }
              >
                {formatShortDate(points[index].date)}
              </SvgText>
            ))}

          <Path d={areaPath} fill={`url(#${gradientId})`} />
          <Path
            d={linePath}
            stroke={theme.primary}
            strokeWidth={2}
            fill="none"
            strokeLinejoin="round"
          />

          {points.map((point, index) => {
            const isSelected = index === selectedIndex;

            return (
              <Circle
                key={point.workoutId}
                cx={x(index)}
                cy={y(point.value)}
                r={isSelected ? 6 : 3.5}
                fill={isSelected ? theme.primary : theme.surface}
                stroke={theme.primary}
                strokeWidth={2}
              />
            );
          })}

          {/* Larger invisible touch targets for selecting points */}
          {detailed &&
            onSelectPoint &&
            points.map((point, index) => (
              <Circle
                key={`hit-${point.workoutId}`}
                cx={x(index)}
                cy={y(point.value)}
                r={16}
                fill="transparent"
                onPress={() => onSelectPoint(index)}
              />
            ))}
        </Svg>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 13,
  },
});
