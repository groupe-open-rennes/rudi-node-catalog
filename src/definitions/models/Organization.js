const mod = 'orgSch'
// -------------------------------------------------------------------------------------------------
// External dependencies
// -------------------------------------------------------------------------------------------------
import _ from 'lodash'
import mongoose from 'mongoose'

const { omit } = _

// -------------------------------------------------------------------------------------------------
// Constants
// -------------------------------------------------------------------------------------------------
import {
  API_COLLECTION_TAG,
  API_ORGANIZATION_ADDRESS,
  API_ORGANIZATION_ATTACHMENT_STATUS,
  API_ORGANIZATION_CAPTION,
  API_ORGANIZATION_COORDINATES,
  API_ORGANIZATION_ID,
  API_ORGANIZATION_NAME,
  API_ORGANIZATION_SUMMARY,
  API_ORGANIZATION_IMAGE,
  API_ORGANIZATION_URL,
  API_ORGANIZATION_EMAIL,
  API_ORGANIZATION_PHONE,
  API_ORGANIZATION_VALIDATION_STATUS,
  DB_LOGO_PORTAL_MODIFIED_AT,
  DB_PORTAL_MODIFIED_AT,
  DB_PUBLISHED_AT,
  FIELDS_TO_SKIP,
} from '../../db/dbFields.js'

// -------------------------------------------------------------------------------------------------
// Internal dependencies
// -------------------------------------------------------------------------------------------------
import { makeSearchable } from '../../db/dbActions.js'
import { RudiError } from '../../utils/errors.js'
import { GpsCoordinatesSchema } from '../schemas/GpsCoordinates.js'
import { UuidV4Schema } from '../schemas/Identifiers.js'
import { VALID_EMAIL, VALID_PHONE, VALID_URI, VALID_UUID } from '../schemaValidators.js'

export const OrganizationStatus = {
  DRAFT: 'DRAFT',
  IN_PROGRESS: 'IN_PROGRESS',
  CANCELLED: 'CANCELLED',
  VALIDATED: 'VALIDATED',
  DISENGAGED: 'DISENGAGED',
  ARCHIVE_IN_PROGRESS: 'ARCHIVE_IN_PROGRESS',
  UPDATE_IN_PROGRESS: 'UPDATE_IN_PROGRESS',
  UPDATE_REFUSED: 'UPDATE_REFUSED',
}
export const LinkedProducerStatus = {
  DRAFT: 'DRAFT',
  IN_PROGRESS: 'IN_PROGRESS',
  CANCELLED: 'CANCELLED',
  VALIDATED: 'VALIDATED',
  DISENGAGED: 'DISENGAGED',
  DETACH_IN_PROGRESS: 'DETACH_IN_PROGRESS',
}

// -------------------------------------------------------------------------------------------------
// Custom schema definition
// -------------------------------------------------------------------------------------------------
const OrganizationSchema = new mongoose.Schema(
  {
    /**
     * Unique and permanent identifier for the organization in RUDI
     * system (required)
     */
    [API_ORGANIZATION_ID]: UuidV4Schema,

    /** Updated offical name of the organization */
    [API_ORGANIZATION_NAME]: {
      type: String,
      required: true,
    },

    /** Explicit/complete name for an acronym, or alternative name of the organization */
    [API_ORGANIZATION_CAPTION]: String,

    /** Description of the organization */
    [API_ORGANIZATION_SUMMARY]: String,

    /** Updated offical postal address of the organization */
    [API_ORGANIZATION_ADDRESS]: String,

    /** UUID of the organization image */
    [API_ORGANIZATION_IMAGE]: { type: String, trim: true, match: VALID_UUID },

    /** Access URL of the organization */
    [API_ORGANIZATION_URL]: { type: String, trim: true, match: VALID_URI },

    /** Email address of the organization */
    [API_ORGANIZATION_EMAIL]: { type: String, trim: true, lowercase: true, match: VALID_EMAIL },

    /** Phone number of the organization */
    [API_ORGANIZATION_PHONE]: { type: String, trim: true, match: VALID_PHONE },

    /** 2D GPS coordinates of the organization (EPSG:4326/WGS 84) */
    [API_ORGANIZATION_COORDINATES]: GpsCoordinatesSchema,

    /** Tag for identifying a collection of resources */
    [API_COLLECTION_TAG]: String,

    /** Status of the organization on portal */
    [API_ORGANIZATION_VALIDATION_STATUS]: {
      type: String,
      enum: Object.values(OrganizationStatus),
    },

    /** Status of the organization attachement to this node on Portal */
    [API_ORGANIZATION_ATTACHMENT_STATUS]: {
      type: String,
      enum: Object.values(LinkedProducerStatus),
    },

    /** Time when this organization was succesfully published on RUDI portal */
    [DB_PUBLISHED_AT]: Date,

    [DB_PORTAL_MODIFIED_AT]: String,

    [DB_LOGO_PORTAL_MODIFIED_AT]: String,
  },
  {
    id: false,
    timestamps: true, // Adds mongoose fields 'updatedAt' and 'createdAt'
    // optimisticConcurrency: true,
    strict: true,
    // runSettersOnQuery: true,
    // toObject: {
    //   getters: true,
    //   setters: true,
    //   virtuals: false,
    // },
  }
)

// -------------------------------------------------------------------------------------------------
// Schema refinements
// -------------------------------------------------------------------------------------------------

// ----- toJSON cleanup
OrganizationSchema.methods.toJSON = function () {
  return omit(this.toObject(), FIELDS_TO_SKIP)
}

// -------------------------------------------------------------------------------------------------
// Exports
// -------------------------------------------------------------------------------------------------
export const Organization = mongoose.model('Organization', OrganizationSchema)

Organization.getSearchableFields = () => [API_ORGANIZATION_ID, API_ORGANIZATION_NAME]

Organization.initialize = async () => {
  const fun = 'initOrganization'
  try {
    // logT(mod, fun)
    await makeSearchable(Organization)
    return `Organization indexes created`
  } catch (err) {
    RudiError.treatError(mod, fun, err)
  }
}
// -------------------------------------------------------------------------------------------------
// Exports
// -------------------------------------------------------------------------------------------------
export default Organization
