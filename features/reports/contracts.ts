import { z } from "zod";

export const complianceReportDtoSchema = z.object({
  deviceId: z.string(),
  emailHashed: z.string(),
  ComplianceStartDate: z.string().optional(),
  ComplianceEndDate: z.string().optional(),
  timeZoneName: z.string().optional(),
});
export type ComplianceReportDto = z.infer<typeof complianceReportDtoSchema>;

export const complianceReportResultSchema = z.object({
  HeaderMetrics: z.object({
    reportId: z.string(),
    name: z.string(),
    birthday: z.string(),
    age: z.number().finite(),
    daysFromTo: z.number().finite(),
  }),
  AnalysisSummaryMetrics: z.object({
    averageAHI: z.union([z.number().finite(), z.null()]),
    averageUsageTime: z.union([z.number().finite(), z.null()]),
    averagePressure: z.union([z.number().finite(), z.null()]),
    averageLeak: z.union([z.number().finite(), z.null()]),
  }),
  AhiMetrics: z.object({
    ahi: z.union([z.number().finite(), z.null()]),
    obstructiveApneas: z.union([z.number().finite(), z.null()]),
    obstructiveHypopneas: z.union([z.number().finite(), z.null()]),
    leak: z.union([z.number().finite(), z.null()]),
  }),
  UsageMetrics: z.object({
    daysUsed: z.union([z.number().finite(), z.null()]),
    daysUsedOver4Hours: z.union([z.number().finite(), z.null()]),
    averageUsageTimePerTotalDays: z.union([z.number().finite(), z.null()]),
    maxUsageTime: z.union([z.number().finite(), z.null()]),
    daysNotUsed: z.union([z.number().finite(), z.null()]),
    daysUsedUnder4Hours: z.union([z.number().finite(), z.null()]),
    averageUsageTimePerUsedDays: z.union([z.number().finite(), z.null()]),
  }),
  BreathingEventMetrics: z.object({
    ahi: z.union([z.number().finite(), z.null()]),
    obstructiveApneas: z.union([z.number().finite(), z.null()]),
    obstructiveHypopneas: z.union([z.number().finite(), z.null()]),
    centralApneas: z.union([z.number().finite(), z.null()]),
    centralHypopneas: z.union([z.number().finite(), z.null()]),
    averageApneaDuration: z.union([z.number().finite(), z.null()]),
    ifl: z.union([z.number().finite(), z.null()]),
    snoring: z.union([z.number().finite(), z.null()]),
  }),
  PressureMetrics: z.object({
    averagePressure: z.union([z.number().finite(), z.null()]),
    maxPressure: z.union([z.number().finite(), z.null()]),
    p90Pressure: z.union([z.number().finite(), z.null()]),
  }),
  LeakMetrics: z.object({
    averageLeak: z.union([z.number().finite(), z.null()]),
    maxLeak: z.union([z.number().finite(), z.null()]),
    p90Leak: z.union([z.number().finite(), z.null()]),
    leakLimitExceedance: z.union([z.number().finite(), z.null()]),
  }),
  DeviceSettingsMetrics: z.object({
    mode: z.union([z.string(), z.null()]),
    ramp: z.union([z.number().finite(), z.null()]),
    maskLeak: z.union([z.number().finite(), z.null()]),
    therapyPressure: z.union([
      z.object({ min: z.number().finite(), max: z.number().finite() }),
      z.null(),
    ]),
    rampStartPressure: z.union([z.number().finite(), z.null()]),
    analysisParameter: z.union([z.string(), z.null()]),
    comfortControlPlusLevel: z.union([z.number().finite(), z.null()]),
    tubingType: z.union([z.string(), z.null()]),
    heatedHumidifier: z.union([z.boolean(), z.null()]),
    heatedTube: z.union([z.boolean(), z.null()]),
  }),
});
export type ComplianceReportResult = z.infer<typeof complianceReportResultSchema>;

export const sessionWindowSchema = z.union([
  z.literal(0),
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
]);
export type SessionWindow = z.infer<typeof sessionWindowSchema>;

export const lastSyncQuerySchema = z.object({ email: z.string(), deviceId: z.string() });
export type LastSyncQuery = z.infer<typeof lastSyncQuerySchema>;

export const lastSyncResultSchema = z.object({
  lastEvent: z.string(),
  lastSyncDate: z.string(),
  lastSettingSyncDate: z.string().optional(),
});
export type LastSyncResult = z.infer<typeof lastSyncResultSchema>;

export const sessionQuerySchema = z.object({
  email: z.string(),
  deviceId: z.string(),
  session: sessionWindowSchema,
  timeZone: z.number().finite().optional(),
  timeZoneName: z.string().optional(),
});
export type SessionQuery = z.infer<typeof sessionQuerySchema>;

export const dataBySessionResultSchema = z.object({
  ahi: z.number().finite(),
  avgLeak: z.number().finite(),
  usageHours: z.number().finite(),
  maskRemoved: z.number().finite(),
  sleepScore: z.number().finite(),
});
export type DataBySessionResult = z.infer<typeof dataBySessionResultSchema>;

export const reportBySessionQuerySchema = sessionQuerySchema.extend({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});
export type ReportBySessionQuery = z.infer<typeof reportBySessionQuerySchema>;

export const reportBySessionResultSchema = z.object({
  datesOfReport: z.string(),
  usage: z.number().finite(),
  numberOfDays: z.number().finite(),
  notUsed: z.number().finite(),
  averageHoursPerNight: z.number().finite(),
  greaterThanFour: z.number().finite(),
  greaterThanSix: z.number().finite(),
  apnea: z.number().finite(),
  hypopnea: z.number().finite(),
  AHI: z.number().finite(),
  apneaDuration: z.number().finite(),
  apneaPercentage: z.number().finite(),
  apneaAvgLength: z.number().finite(),
  longestApnea: z.number().finite(),
  flowLtdIndex: z.number().finite(),
  snoreIndex: z.number().finite(),
  minPressure: z.number().finite(),
  maxPressure: z.number().finite(),
  averagePressure: z.number().finite(),
  ninetyFivePercentilePressure: z.number().finite(),
  averageLeak: z.number().finite(),
  ninetyFivePercentileLeak: z.number().finite(),
  sleepScore: z.number().finite(),
  avgMaskRemoved: z.number().finite(),
  leakAvgRange: z.number().finite(),
});
export type ReportBySessionResult = z.infer<typeof reportBySessionResultSchema>;

export const eventGraphDtoSchema = z.object({ label: z.string(), value: z.number().finite() });
export type EventGraphDto = z.infer<typeof eventGraphDtoSchema>;

export const barChartResponseSchema = z.union([
  z.array(eventGraphDtoSchema),
  z.object({ data: z.array(eventGraphDtoSchema) }),
  z
    .object({ values: z.array(z.number().finite()), labels: z.array(z.string()) })
    .refine(
      (value) => value.values.length === value.labels.length,
      "Chart labels and values differ in length",
    ),
]);
export type BarChartResponse = z.infer<typeof barChartResponseSchema>;

export const totalRuntimeDtoSchema = z.object({ totalRunningTime: z.number().finite() });
export type TotalRuntimeDto = z.infer<typeof totalRuntimeDtoSchema>;

export const reportTypeSchema = z.union([
  z.literal("STANDARD"),
  z.literal("ADVANCED"),
  z.literal("FAA"),
]);
export type ReportType = z.infer<typeof reportTypeSchema>;

export const generatePdfDtoSchema = z.object({
  email: z.string(),
  deviceId: z.string(),
  session: sessionWindowSchema,
  name: z.string(),
  provider: z.string().optional(),
  timeZone: z.number().finite().optional(),
  timeZoneName: z.string().optional(),
  language: z.string(),
  type: reportTypeSchema,
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});
export type GeneratePdfDto = z.infer<typeof generatePdfDtoSchema>;

export const parameterQuerySchema = z.object({ email: z.string(), deviceId: z.string() });
export type ParameterQuery = z.infer<typeof parameterQuerySchema>;

export const parameterResultSchema = z
  .object({
    _id: z.string().optional(),
    email: z.string().optional(),
    deviceId: z.string().optional(),
    startingPressure: z.union([z.number().finite(), z.null()]).optional(),
    minimumPressure: z.union([z.number().finite(), z.null()]).optional(),
    maximumPressure: z.union([z.number().finite(), z.null()]).optional(),
    startingRampPressure: z.union([z.number().finite(), z.null()]).optional(),
    rampDuration: z.union([z.number().finite(), z.null()]).optional(),
    EZEX: z.union([z.number().finite(), z.null()]).optional(),
    rampStartPressure: z.union([z.number().finite(), z.null()]).optional(),
    minPressure: z.union([z.number().finite(), z.null()]).optional(),
    maxPressure: z.union([z.number().finite(), z.null()]).optional(),
    pressureMin: z.union([z.number().finite(), z.null()]).optional(),
    pressureMax: z.union([z.number().finite(), z.null()]).optional(),
    therapyPressureMin: z.union([z.number().finite(), z.null()]).optional(),
    therapyPressureMax: z.union([z.number().finite(), z.null()]).optional(),
    gentleRisePressure: z.union([z.number().finite(), z.null()]).optional(),
    gentleRiseDuration: z.union([z.number().finite(), z.null()]).optional(),
    ramp: z.union([z.number().finite(), z.null()]).optional(),
    rampTime: z.union([z.number().finite(), z.null()]).optional(),
    airRelief: z.union([z.number().finite(), z.null()]).optional(),
    comfortControlPlusLevel: z.union([z.number().finite(), z.null()]).optional(),
    mode: z.union([z.string(), z.null()]).optional(),
    tubingType: z.union([z.string(), z.null()]).optional(),
    heatedHumidifier: z.union([z.boolean(), z.null()]).optional(),
    heatedTube: z.union([z.boolean(), z.null()]).optional(),
  })
  .catchall(z.unknown());
export type ParameterResult = z.infer<typeof parameterResultSchema>;

export const sleepScoreEventDtoSchema = z.object({
  totalHoursRating: z.number().finite(),
  ahiRating: z.number().finite(),
  sessionsRating: z.number().finite(),
  snoreRating: z.number().finite(),
  flowLimitedRating: z.number().finite(),
  leakRating: z.number().finite(),
  sleepScore: z.number().finite(),
});
export type SleepScoreEventDto = z.infer<typeof sleepScoreEventDtoSchema>;
