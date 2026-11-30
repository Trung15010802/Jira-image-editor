import type { KonvaEventObject } from 'konva/lib/Node'
import { Arrow, Circle, Ellipse, Group, Rect, Text } from 'react-konva'
import {
  CALLOUT_LINE_HEIGHT,
  calloutTextColor,
  getCalloutLayout,
} from '../lib/callout'
import type { CalloutAnnotation } from '../types'

export type CalloutPart = 'region' | 'label'

interface CalloutShapeProps {
  annotation: CalloutAnnotation
  draggable: boolean
  labelDraggable?: boolean
  selected?: boolean
  onSelect: () => void
  onDragStart: (part: CalloutPart) => void
  onDragEnd: (part: CalloutPart, x: number, y: number) => void
  onEditText: () => void
}

const setCursor = (event: KonvaEventObject<MouseEvent>, cursor: string) => {
  const stage = event.target.getStage()
  if (stage) stage.container().style.cursor = cursor
}

export function CalloutShape({
  annotation,
  draggable,
  labelDraggable,
  selected,
  onSelect,
  onDragStart,
  onDragEnd,
  onEditText,
}: CalloutShapeProps) {
  const layout = getCalloutLayout(annotation)
  const { width, height, shape, color, strokeWidth, fontSize, text } = annotation
  const hasText = text.trim().length > 0
  const canDragLabel = labelDraggable ?? draggable
  const select = (event: KonvaEventObject<MouseEvent | TouchEvent>) => {
    event.cancelBubble = true
    onSelect()
  }

  const region =
    shape === 'circle' ? (
      <Ellipse
        x={width / 2}
        y={height / 2}
        radiusX={width / 2}
        radiusY={height / 2}
        fill="rgba(0,0,0,0.001)"
        stroke={color}
        strokeWidth={strokeWidth}
        hitStrokeWidth={Math.max(16, strokeWidth * 3)}
        onMouseEnter={(event) => {
          if (draggable) setCursor(event, 'move')
        }}
        onMouseLeave={(event) => setCursor(event, '')}
      />
    ) : (
      <Rect
        width={width}
        height={height}
        fill="rgba(0,0,0,0.001)"
        stroke={color}
        strokeWidth={strokeWidth}
        hitStrokeWidth={Math.max(16, strokeWidth * 3)}
        onMouseEnter={(event) => {
          if (draggable) setCursor(event, 'move')
        }}
        onMouseLeave={(event) => setCursor(event, '')}
      />
    )

  const label = hasText ? (
    <Group
      x={layout.label.x}
      y={layout.label.y}
      draggable={canDragLabel}
      onMouseDown={select}
      onTap={select}
      onMouseEnter={(event) => {
        if (canDragLabel) setCursor(event, 'move')
      }}
      onMouseLeave={(event) => setCursor(event, '')}
      onDblClick={(event) => {
        event.cancelBubble = true
        onEditText()
      }}
      onDragStart={(event) => {
        event.cancelBubble = true
        onDragStart('label')
      }}
      onDragEnd={(event) => {
        if (event.target !== event.currentTarget) return
        event.cancelBubble = true
        onDragEnd('label', event.target.x(), event.target.y())
      }}
    >
      <Rect
        width={layout.label.width}
        height={layout.label.height}
        fill={color}
        cornerRadius={layout.label.height * 0.28}
      />
      {selected && canDragLabel ? (
        <Rect
          width={layout.label.width}
          height={layout.label.height}
          stroke="#38bdf8"
          strokeWidth={1.5}
          strokeScaleEnabled={false}
          dash={[4, 3]}
          cornerRadius={layout.label.height * 0.28}
          listening={false}
        />
      ) : null}
      <Text
        x={layout.padding}
        text={text}
        width={Math.max(0, layout.label.width - layout.padding * 2)}
        height={layout.label.height}
        align="left"
        verticalAlign="middle"
        wrap="none"
        lineHeight={CALLOUT_LINE_HEIGHT}
        fill={calloutTextColor(color)}
        fontSize={fontSize}
        fontStyle="bold"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        listening={false}
      />
    </Group>
  ) : (
    <Circle
      x={layout.label.x}
      y={layout.label.y}
      radius={layout.dotRadius}
      fill={color}
      draggable={canDragLabel}
      onMouseDown={select}
      onTap={select}
      onMouseEnter={(event) => {
        if (canDragLabel) setCursor(event, 'move')
      }}
      onMouseLeave={(event) => setCursor(event, '')}
      onDblClick={(event) => {
        event.cancelBubble = true
        onEditText()
      }}
      onDragStart={(event) => {
        event.cancelBubble = true
        onDragStart('label')
      }}
      onDragEnd={(event) => {
        if (event.target !== event.currentTarget) return
        event.cancelBubble = true
        onDragEnd('label', event.target.x(), event.target.y())
      }}
    />
  )

  return (
    <Group
      x={annotation.x}
      y={annotation.y}
      draggable={draggable}
      onMouseDown={select}
      onTap={select}
      onDragStart={() => onDragStart('region')}
      onDragEnd={(event) => {
        if (event.target !== event.currentTarget) return
        onDragEnd('region', event.target.x(), event.target.y())
      }}
    >
      {region}
      {layout.arrow.length === 4 ? (
        <Arrow
          points={layout.arrow}
          stroke={color}
          fill={color}
          strokeWidth={strokeWidth}
          pointerLength={Math.max(14, strokeWidth * 4)}
          pointerWidth={Math.max(14, strokeWidth * 4)}
          lineCap="round"
          lineJoin="round"
          listening={false}
        />
      ) : null}
      {label}
    </Group>
  )
}
