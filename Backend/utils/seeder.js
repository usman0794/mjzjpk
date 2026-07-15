const User = require('../models/User');
const Platform = require('../models/Platform');
const PlatformField = require('../models/PlatformField');
const IncidentType = require('../models/IncidentType');
const Role = require('../models/Role');
const { getDefaultFieldsForPlatform } = require('../services/platformService');

const seedDatabase = async () => {
  try {
    // 1. Admin user — credentials MUST be supplied via environment variables.
    //    No insecure fallback: if ADMIN_EMAIL or ADMIN_PASSWORD is missing the
    //    seeder skips admin creation and logs a clear warning instead of silently
    //    seeding a well-known default account.
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      const adminEmail    = process.env.ADMIN_EMAIL;
      const adminPassword = process.env.ADMIN_PASSWORD;

      if (!adminEmail || !adminPassword) {
        console.warn(
          '[Seeder] WARNING: ADMIN_EMAIL and ADMIN_PASSWORD env vars are not set. ' +
          'Skipping admin user creation. Set both variables and re-run the seeder ' +
          'to create the initial admin account.'
        );
      } else {
        await User.create({
          fullName: 'System Admin', username: 'system_admin', gender: 'male',
          email: adminEmail, password: adminPassword,
          role: 'admin', status: 'active',
        });
      }
    }

    // 2. Platforms
    const platformsCount = await Platform.countDocuments();
    if (platformsCount === 0) {
      const initialPlatforms = [
        { name: 'WhatsApp',      icon: 'chat',       description: 'WhatsApp messenger' },
        { name: 'Facebook',      icon: 'facebook',   description: 'Facebook social media' },
        { name: 'Instagram',     icon: 'camera_alt', description: 'Instagram social media' },
        { name: 'Twitter',       icon: 'alternate_email', description: 'Twitter/X social media' },
        { name: 'Telegram',      icon: 'send',       description: 'Telegram messenger' },
        { name: 'Website/Other', icon: 'language',   description: 'Other websites or platforms' },
      ];
      await Platform.insertMany(initialPlatforms);
    }

    // 3. Platform default fields
    const allPlatforms = await Platform.find();
    for (const platform of allPlatforms) {
      const fieldCount = await PlatformField.countDocuments({ platformId: platform._id });
      if (fieldCount === 0) {
        const defs = getDefaultFieldsForPlatform(platform.name);
        if (defs.length) {
          await PlatformField.insertMany(
            defs.map((f, i) => ({ ...f, platformId: platform._id, displayOrder: i + 1 }))
          );
        }
      }
    }

    // Clean up any legacy 'countryCode' fields that shouldn't be there anymore
    await PlatformField.deleteMany({ fieldKey: 'countryCode' });

    // 4. Report Roles (PM, PMM) — idempotent
    let pmRole = await Role.findOne({ name: 'PM' });
    if (!pmRole) {
      pmRole = await Role.create({ name: 'PM', description: 'Project Manager / Middleman role', displayOrder: 1 });
    }
    let pmmRole = await Role.findOne({ name: 'PMM' });
    if (!pmmRole) {
      pmmRole = await Role.create({ name: 'PMM', description: 'Product Marketing Manager role', displayOrder: 2 });
    }

    // 5. Scam Categories — seeded per role, idempotent
    // Remove old default categories if they exist
    const oldCategoryNames = [
      'Fake Escrow', 'Payment Scam', 'Fake Middleman', 'Deal Fraud',
      'Commission Fraud', 'Fake Deal', 'Impersonation', 'Advance Fee Scam'
    ];
    await IncidentType.deleteMany({ name: { $in: oldCategoryNames } });

    const categorySeeds = [
      // PM as Scammer
      { name: 'Double Refund', description: 'Scammer issues or claims a double refund.', roleId: pmRole._id },
      { name: 'Return After the Refund', description: 'Scammer returns the product after already getting a refund.', roleId: pmRole._id },
      { name: 'Fake Review', description: 'Scammer leaves a fake or misleading review.', roleId: pmRole._id },
      { name: 'Deleted Reviews After Commission', description: 'Scammer deletes their review after receiving the commission.', roleId: pmRole._id },
      { name: '1 Star Review', description: 'Scammer maliciously leaves a 1-star review.', roleId: pmRole._id },
      
      // PMM as Scammer
      { name: 'Commission Holding (Not paying)', description: 'Scammer holds or refuses to pay the agreed commission.', roleId: pmmRole._id },
      { name: 'Fake Refund Screenshot', description: 'Scammer provides a fake or edited screenshot of a refund.', roleId: pmmRole._id },
      { name: 'Change Rule After Order', description: 'Scammer changes the rules or conditions after the order is placed.', roleId: pmmRole._id },
    ];

    for (const seed of categorySeeds) {
      const exists = await IncidentType.findOne({ name: seed.name, roleId: seed.roleId });
      if (!exists) await IncidentType.create(seed);
    }

  } catch (error) {
    console.error('[Seeder] Error:', error);
  }
};

module.exports = seedDatabase;
