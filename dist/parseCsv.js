"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const csv_parser_1 = __importDefault(require("csv-parser"));
const prisma = new client_1.PrismaClient();
// Match vendor name against known regex patterns
function matchVendorByPattern(rawName) {
    return __awaiter(this, void 0, void 0, function* () {
        const patterns = yield prisma.vendorPattern.findMany({
            include: { vendor: true },
        });
        for (const { pattern, vendor } of patterns) {
            const regex = new RegExp(pattern, 'i'); // case-insensitive
            if (regex.test(rawName)) {
                return vendor;
            }
        }
        return null;
    });
}
// Fallback: create new vendor with raw name
function getOrCreateVendor(rawName) {
    return __awaiter(this, void 0, void 0, function* () {
        const matchedVendor = yield matchVendorByPattern(rawName);
        if (matchedVendor)
            return matchedVendor;
        return yield prisma.vendor.upsert({
            where: { name: rawName },
            update: {},
            create: { name: rawName },
        });
    });
}
function parseCsvFile(filePath) {
    return __awaiter(this, void 0, void 0, function* () {
        const absolutePath = path_1.default.isAbsolute(filePath)
            ? filePath
            : path_1.default.join(process.cwd(), filePath);
        const transactions = [];
        return new Promise((resolve, reject) => {
            fs_1.default.createReadStream(absolutePath)
                .pipe((0, csv_parser_1.default)())
                .on('data', (row) => {
                var _a, _b;
                // Adapt these keys to your actual CSV structure
                const rawVendorName = (_b = (_a = row['Description']) === null || _a === void 0 ? void 0 : _a.trim()) !== null && _b !== void 0 ? _b : '';
                const amount = parseFloat(row['Amount']);
                const date = new Date(row['Date']);
                if (rawVendorName && !isNaN(amount) && !isNaN(date.getTime())) {
                    transactions.push({ date, amount, rawVendorName });
                }
            })
                .on('end', () => __awaiter(this, void 0, void 0, function* () {
                for (const { rawVendorName, amount, date } of transactions) {
                    const vendor = yield getOrCreateVendor(rawVendorName);
                    yield prisma.transaction.create({
                        data: {
                            amount,
                            date,
                            vendorId: vendor.id,
                        },
                    });
                }
                console.log(`✅ Imported ${transactions.length} transactions.`);
                resolve();
            }))
                .on('error', reject);
        });
    });
}
// Replace with your actual CSV file path
const filePath = 'C:\\Users\\mitch\\Downloads\\CreditCard1.csv';
parseCsvFile(filePath).catch((err) => {
    console.error('❌ Failed to parse CSV:', err);
});
