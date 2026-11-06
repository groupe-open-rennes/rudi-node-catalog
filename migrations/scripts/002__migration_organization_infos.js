const mod = '002__migration_organization_infos'

import { logI, logT } from '../../src/utils/logging.js'

import * as OrganizationModule from '../../src/definitions/models/Organization.js'
import {
  API_ORGANIZATION_EMAIL,
  API_ORGANIZATION_IMAGE,
  API_ORGANIZATION_PHONE,
  API_ORGANIZATION_URL,
} from '../../src/db/dbFields.js'

const NEW_FIELDS = [
  API_ORGANIZATION_IMAGE,
  API_ORGANIZATION_URL,
  API_ORGANIZATION_EMAIL,
  API_ORGANIZATION_PHONE,
]

/**
 * Builds and retrieves the Organization model using the provided database connection and schema.
 *
 * @param {Object} options - The configuration object.
 * @param {Object} options.connection - The database connection to use for associating the schema to the model.
 *
 * @return {Object} The Organization model associated with the database connection.
 * @throws {Error} If the 'Organization' schema is not found.
 */
function buildSchema({ connection }) {
  const fun = 'buildSchema'
  logT(mod, fun)

  const schema =
    OrganizationModule.Organization?.schema ||
    OrganizationModule.schema ||
    OrganizationModule.default?.schema
  if (!schema) throw new Error("Schema 'Organization' not found")
  return connection.models?.Organization || connection.model('Organization', schema)
}

/**
 * Migrates organizations by initializing the new fields (image, url, email, phone) to null when missing.
 *
 * @param {Object} param - The parameter object.
 * @param {Object} param.connection - The database connection to use for schema and operations.
 * @return {Promise<void>} A promise that resolves when the migration process completes.
 */
export async function migrate({ connection }) {
  const fun = 'migrateOrganizationPortalFields'
  logT(mod, fun)

  const Organization = buildSchema({ connection })

  for (const field of NEW_FIELDS) {
    const res = await Organization.updateMany(
      { [field]: { $exists: false } },
      { $set: { [field]: null } },
      { timestamps: false }
    )
    logI(mod, fun, `Field '${field}' initialized on ${res.modifiedCount} organizations`)
  }
}
