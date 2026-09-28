import { z } from "zod";
import { request } from "@/lib/http/validated-request";
import { qs } from "@/lib/http/query";
import {
  complianceReportResultSchema,
  lastSyncResultSchema,
  dataBySessionResultSchema,
  reportBySessionResultSchema,
  barChartResponseSchema,
  sleepScoreEventDtoSchema,
  totalRuntimeDtoSchema,
  parameterResultSchema,
} from "@/features/reports/contracts";
import type {
  ComplianceReportDto,
  LastSyncQuery,
  SessionQuery,
  ReportBySessionQuery,
  ParameterQuery,
  GeneratePdfDto,
} from "@/features/reports/contracts";
export const reportsApi = {
  complianceReport: (dto: ComplianceReportDto) =>
    request(complianceReportResultSchema, "/home-care/devices/compliance-report", {
      method: "POST",
      body: JSON.stringify(dto),
    }),
  getLastSyncDate: (q: LastSyncQuery, signal?: AbortSignal) =>
    request(lastSyncResultSchema, `/event/getLastSyncDate${qs(q)}`, { signal }),
  getDataBySession: (q: SessionQuery, signal?: AbortSignal) =>
    request(dataBySessionResultSchema, `/event/getDataBySession${qs(q)}`, { signal }),
  reportBySession: (q: ReportBySessionQuery, signal?: AbortSignal) =>
    request(reportBySessionResultSchema, `/event/reportBySession${qs(q)}`, { signal }),
  getAverageTime: (q: SessionQuery, signal?: AbortSignal) =>
    request(barChartResponseSchema, `/event/getAverageTime${qs(q)}`, { signal }),
  getAverageLeak: (q: SessionQuery, signal?: AbortSignal) =>
    request(barChartResponseSchema, `/event/getAverageLeak${qs(q)}`, { signal }),
  getAverageAHI: (q: SessionQuery, signal?: AbortSignal) =>
    request(barChartResponseSchema, `/event/getAverageAHI${qs(q)}`, { signal }),
  getAverageSleepScore: (q: SessionQuery, signal?: AbortSignal) =>
    request(barChartResponseSchema, `/event/getAverageSleepScore${qs(q)}`, { signal }),
  getAverageMaskRemoved: (q: SessionQuery, signal?: AbortSignal) =>
    request(barChartResponseSchema, `/event/getAverageMaskRemoved${qs(q)}`, { signal }),
  getSleepScore: (q: SessionQuery, signal?: AbortSignal) =>
    request(sleepScoreEventDtoSchema, `/event/getSleepScore${qs(q)}`, { signal }),
  getSessionSleepScore: (q: SessionQuery, signal?: AbortSignal) =>
    request(sleepScoreEventDtoSchema, `/event/getSessionSleepScore${qs(q)}`, { signal }),
  totalRunningTime: (q: SessionQuery, signal?: AbortSignal) =>
    request(totalRuntimeDtoSchema, `/event/totalRunningTime${qs(q)}`, { signal }),
  getParameter: (q: ParameterQuery, signal?: AbortSignal) =>
    request(parameterResultSchema, `/parameter/getByEmailAndDeviceId${qs(q)}`, { signal }),
  generatePdf: (dto: GeneratePdfDto): Promise<string> =>
    request(
      z.url().refine((value) => ["https:", "http:"].includes(new URL(value).protocol)),
      `/event/generatePdf${qs(dto)}`,
    ),
  getReportWithDailyLog: (dto: GeneratePdfDto): Promise<string> =>
    request(
      z.url().refine((value) => ["https:", "http:"].includes(new URL(value).protocol)),
      `/event/getReportWithDailyLog${qs(dto)}`,
    ),
};
