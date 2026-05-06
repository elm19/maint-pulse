"use client"

import { Line, LineChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

import type { Machine } from "@/lib/types"

export function SensorChart({ machine, sensorKey }: { machine: Machine; sensorKey?: string }) {
  const visibleSensors = sensorKey
    ? machine.sensors.filter((sensor) => sensor.key === sensorKey)
    : machine.sensors

  const data = machine.sensorData.map((reading) => ({
    time: new Date(reading.timestamp).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    ...reading.values,
  }))

  return (
    <div className="h-[320px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 12, right: 12, left: 0, bottom: 12 }}>
          <CartesianGrid stroke="var(--color-border)" strokeDasharray="4 4" vertical={false} />
          <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={10} />
          <YAxis tickLine={false} axisLine={false} tickMargin={10} width={48} />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "1px solid var(--color-border)",
              background: "var(--color-card)",
            }}
          />
          <Legend verticalAlign="top" height={32} />
          {visibleSensors.map((sensor) => (
            <Line
              key={sensor.id}
              type="monotone"
              dataKey={sensor.key}
              name={sensor.name}
              stroke={sensor.color}
              strokeWidth={2.25}
              dot={false}
              activeDot={{ r: 4 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
