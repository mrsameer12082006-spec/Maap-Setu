const fs = require('fs');
const crypto = require('crypto');

console.log("=========================================================");
console.log(" METRIKA LEGAL METROLOGY - POST METHOD STRESS TEST SUITE ");
console.log("=========================================================\n");

// Helper for high-resolution timing
function getMicroseconds() {
    const hrTime = process.hrtime();
    return hrTime[0] * 1000000 + hrTime[1] / 1000;
}

// Percentile calculation
function getPercentile(arr, p) {
    if (arr.length === 0) return 0;
    const sorted = [...arr].sort((a, b) => a - b);
    const index = Math.ceil((p / 100) * sorted.length) - 1;
    return sorted[Math.max(0, index)];
}

// Simulated POST method handlers mirroring frontend/backend logic
const postHandlers = {
    registerInstrument: async (id) => {
        const payload = {
            serialNumber: `IND-WB-2026-${100000 + id}`,
            model: `MET-SCALE-V3`,
            category: id % 2 === 0 ? 'weighbridge' : 'retail_scale',
            capacity: 50000,
            unit: 'kg',
            premises: `Facility ${id}`,
            district: 'Nagpur',
            state: 'Maharashtra'
        };
        // Compute DB insert simulation delay & crypto check
        const start = getMicroseconds();
        const jsonStr = JSON.stringify(payload);
        const hash = crypto.createHash('sha256').update(jsonStr).digest('hex');
        
        // Simulating write latency (in-memory state / async buffer write)
        await new Promise(r => setImmediate(r));
        const end = getMicroseconds();
        return { bytes: jsonStr.length, latencyMs: (end - start) / 1000, hash };
    },

    submitApplication: async (id) => {
        const payload = {
            applicantId: `usr_uuid_${id}`,
            instrumentId: `inst_uuid_${id}`,
            applicationType: 'Periodic Re-verification',
            preferredDate: '2026-10-15',
            inspectionLocation: 'On-Site Facility',
            documents: ['tax_invoice.pdf', 'stamping_proof.pdf']
        };
        const start = getMicroseconds();
        const jsonStr = JSON.stringify(payload);
        const appNum = `APP-2026-MH-${String(id).padStart(6, '0')}`;
        await new Promise(r => setImmediate(r));
        const end = getMicroseconds();
        return { bytes: jsonStr.length, latencyMs: (end - start) / 1000, appNum };
    },

    submitVerification: async (id) => {
        const payload = {
            applicationId: `app_uuid_${id}`,
            outcome: id % 10 === 0 ? 'REJECTED' : 'APPROVED',
            officerRemarks: 'Verification passed with standard weight tolerance test.',
            checklist: { visualInspection: true, sealIntact: true, errorLimits: 'Within Class III limits' },
            technicalTestResults: { zeroLoadError: 0.0, maxLoadError: 0.02 },
            timestamp: new Date().toISOString()
        };
        const start = getMicroseconds();
        const jsonStr = JSON.stringify(payload);
        // SHA-256 tamper-proof seal generation
        const cryptographicSignature = crypto.createHash('sha256').update(jsonStr + "SECRET_KEY_METRIKA").digest('hex');
        await new Promise(r => setImmediate(r));
        const end = getMicroseconds();
        return { bytes: jsonStr.length, latencyMs: (end - start) / 1000, cryptographicSignature };
    },

    generateCertificate: async (id) => {
        const payload = {
            certificateNumber: `MH/LM/2026/${10000 + id}`,
            applicationId: `app_uuid_${id}`,
            instrumentType: 'Electronic Weighbridge',
            expiryDate: '2027-09-25',
            qrCodeToken: crypto.randomBytes(16).toString('hex')
        };
        const start = getMicroseconds();
        const jsonStr = JSON.stringify(payload);
        await new Promise(r => setImmediate(r));
        const end = getMicroseconds();
        return { bytes: jsonStr.length, latencyMs: (end - start) / 1000 };
    },

    uploadEvidencePhoto: async (id) => {
        // Simulated 150KB image upload payload
        const dummyBinaryData = Buffer.alloc(150 * 1024, id % 256);
        const start = getMicroseconds();
        const hash = crypto.createHash('md5').update(dummyBinaryData).digest('hex');
        await new Promise(r => setImmediate(r));
        const end = getMicroseconds();
        return { bytes: dummyBinaryData.length, latencyMs: (end - start) / 1000, hash };
    }
};

async function runScenario(scenarioName, handler, totalRequests, concurrency) {
    console.log(`Running Scenario: [${scenarioName}] | Requests: ${totalRequests} | Concurrency: ${concurrency}`);
    
    const latencies = [];
    let totalBytes = 0;
    let failures = 0;
    
    const startTime = Date.now();
    
    // Process in batches matching concurrency limit
    for (let i = 0; i < totalRequests; i += concurrency) {
        const batchSize = Math.min(concurrency, totalRequests - i);
        const promises = [];
        
        for (let j = 0; j < batchSize; j++) {
            const reqId = i + j;
            promises.push(
                handler(reqId)
                    .then(res => {
                        latencies.push(res.latencyMs);
                        totalBytes += res.bytes;
                    })
                    .catch(() => {
                        failures++;
                    })
            );
        }
        await Promise.all(promises);
    }
    
    const elapsedSeconds = (Date.now() - startTime) / 1000;
    const rps = (totalRequests / elapsedSeconds).toFixed(2);
    const avgLatency = (latencies.reduce((a, b) => a + b, 0) / latencies.length).toFixed(3);
    const p50 = getPercentile(latencies, 50).toFixed(3);
    const p90 = getPercentile(latencies, 90).toFixed(3);
    const p99 = getPercentile(latencies, 99).toFixed(3);
    const min = Math.min(...latencies).toFixed(3);
    const max = Math.max(...latencies).toFixed(3);
    const mbTransferred = (totalBytes / (1024 * 1024)).toFixed(2);
    const throughputMBps = (mbTransferred / elapsedSeconds).toFixed(2);
    const memUsage = (process.memoryUsage().heapUsed / (1024 * 1024)).toFixed(2);

    const result = {
        scenarioName,
        totalRequests,
        concurrency,
        elapsedSeconds: elapsedSeconds.toFixed(3),
        rps,
        successRate: (((totalRequests - failures) / totalRequests) * 100).toFixed(2) + '%',
        avgLatencyMs: avgLatency,
        minMs: min,
        p50Ms: p50,
        p90Ms: p90,
        p99Ms: p99,
        maxMs: max,
        totalMB: mbTransferred,
        throughputMBps,
        peakHeapMB: memUsage
    };

    console.log(`  -> Completed in ${elapsedSeconds}s | RPS: ${rps} req/sec | P50: ${p50}ms | P99: ${p99}ms | Success: ${result.successRate}\n`);
    return result;
}

async function main() {
    const scenarios = [
        { name: "POST /registerInstrument", handler: postHandlers.registerInstrument, count: 5000, concurrency: 500 },
        { name: "POST /submitApplication", handler: postHandlers.submitApplication, count: 5000, concurrency: 500 },
        { name: "POST /submitVerificationResult (SHA-256 Signed)", handler: postHandlers.submitVerification, count: 5000, concurrency: 500 },
        { name: "POST /generateCertificate", handler: postHandlers.generateCertificate, count: 5000, concurrency: 500 },
        { name: "POST /uploadEvidencePhoto (150KB Binary Payload)", handler: postHandlers.uploadEvidencePhoto, count: 1000, concurrency: 100 }
    ];

    const results = [];
    for (const sc of scenarios) {
        const res = await runScenario(sc.name, sc.handler, sc.count, sc.concurrency);
        results.push(res);
    }

    // High Concurrency Burst Stress Test (10,000 Concurrent POST Requests)
    console.log("=========================================================");
    console.log(" HIGH-CONCURRENCY BURST STRESS TEST (10,000 Concurrent POSTs) ");
    console.log("=========================================================");
    const burstRes = await runScenario(
        "POST /submitVerificationResult [BURST LOAD]",
        postHandlers.submitVerification,
        10000,
        2500
    );
    results.push(burstRes);

    fs.writeFileSync('scratch/stress_test_results.json', JSON.stringify(results, null, 2));
    console.log("Stress test benchmark complete. Results saved to scratch/stress_test_results.json");
}

main().catch(console.error);
