import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

const applyChanges = process.argv.includes("--apply");

const normalizeEmail = (value) =>
    typeof value === "string" ? value.trim().toLowerCase() : "";

const isSingleFieldIndex = (index, field) =>
    Object.keys(index.key).length === 1 && index.key[field] === 1;

const main = async () => {
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is missing");
    }

    await mongoose.connect(process.env.MONGO_URI);

    const users = mongoose.connection.db.collection("users");
    const [indexes, documents] = await Promise.all([
        users.indexes(),
        users.find({}, { projection: { email: 1, Email: 1 } }).toArray(),
    ]);

    const legacyIndexes = indexes.filter((index) =>
        index.unique && isSingleFieldIndex(index, "Email")
    );
    const emailIndex = indexes.find((index) =>
        isSingleFieldIndex(index, "email")
    );

    if (emailIndex && !emailIndex.unique) {
        throw new Error(
            `Index ${emailIndex.name} on email is not unique; review it before migrating`
        );
    }

    const owners = new Map();
    const updates = [];
    let documentsMissingEmail = 0;
    let conflictingFields = 0;
    let duplicateEmails = 0;

    for (const document of documents) {
        const email = normalizeEmail(document.email);
        const legacyEmail = normalizeEmail(document.Email);

        if (email && legacyEmail && email !== legacyEmail) {
            conflictingFields += 1;
            continue;
        }

        const normalizedEmail = email || legacyEmail;
        if (!normalizedEmail) {
            documentsMissingEmail += 1;
            continue;
        }

        const existingOwner = owners.get(normalizedEmail);
        if (existingOwner) {
            duplicateEmails += 1;
            continue;
        }
        owners.set(normalizedEmail, document._id);

        if (document.email !== normalizedEmail) {
            updates.push({ id: document._id, email: normalizedEmail });
        }
    }

    if (documentsMissingEmail || conflictingFields || duplicateEmails) {
        console.error("Migration stopped without changing the database.");
        console.error(`Documents missing email: ${documentsMissingEmail}`);
        console.error(`Conflicting email fields: ${conflictingFields}`);
        console.error(`Duplicate normalized emails: ${duplicateEmails}`);
        process.exitCode = 1;
        return;
    }

    console.log(`Users checked: ${documents.length}`);
    console.log(`Email values to normalize: ${updates.length}`);
    console.log(`Legacy unique uppercase indexes to remove: ${legacyIndexes.length}`);
    console.log(`Lowercase unique email index exists: ${Boolean(emailIndex?.unique)}`);

    if (!applyChanges) {
        console.log("Dry run only. Review the report, then run with --apply to migrate.");
        return;
    }

    for (const update of updates) {
        await users.updateOne(
            { _id: update.id },
            { $set: { email: update.email } }
        );
    }

    if (!emailIndex) {
        await users.createIndex(
            { email: 1 },
            { unique: true, name: "email_1" }
        );
    }

    for (const index of legacyIndexes) {
        await users.dropIndex(index.name);
    }

    await users.updateMany(
        { Email: { $exists: true } },
        { $unset: { Email: "" } }
    );

    console.log("Email migration complete.");
};

main()
    .catch((error) => {
        console.error("Email migration failed:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });
