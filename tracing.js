// tracing.js
"use strict";

const { resourceFromAttributes } = require("@opentelemetry/resources");
const { ATTR_SERVICE_NAME } = require("@opentelemetry/semantic-conventions");

// NodeSDK
const { NodeSDK } = require("@opentelemetry/sdk-node");
const { getNodeAutoInstrumentations } = require("@opentelemetry/auto-instrumentations-node");

// OTLP
const {
  OTLPTraceExporter,
} = require("@opentelemetry/exporter-trace-otlp-grpc");
const {
  OTLPMetricExporter,
} = require("@opentelemetry/exporter-metrics-otlp-grpc");


const {
  PeriodicExportingMetricReader,
} = require("@opentelemetry/sdk-metrics");


const { ExpressInstrumentation } = require("@opentelemetry/instrumentation-express");
const { MongoDBInstrumentation } = require("@opentelemetry/instrumentation-mongodb");
const { HttpInstrumentation } = require("@opentelemetry/instrumentation-http");


const traceExporter = new OTLPTraceExporter({
});

const metricExporter = new OTLPMetricExporter({});


const sdk = new NodeSDK({
  resource: resourceFromAttributes({
    [ATTR_SERVICE_NAME]: "todo-service",
  }),
  traceExporter,
  metricReader: new PeriodicExportingMetricReader({
    exporter: metricExporter,
    exportIntervalMillis: 60000,
  }),
  instrumentations: [
    getNodeAutoInstrumentations(),
    new ExpressInstrumentation(),
    new MongoDBInstrumentation(),
    new HttpInstrumentation(),
  ],
});


sdk.start();
console.log("OpenTelemetry SDK started");


process.on("SIGTERM", async () => {
  try {
    await sdk.shutdown();
    console.log("SDK shut down");
  } catch (error) {
    console.error("Error shutting down SDK", error);
  } finally {
    process.exit(0);
  }
});

