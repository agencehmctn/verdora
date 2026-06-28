// sanity/schemas/index.js
// Regroupe les schémas pour les déclarer dans sanity.config.js
//
// Dans ton sanity.config.js :
//   import { schemaTypes } from "./sanity/schemas";
//   ...
//   schema: { types: schemaTypes },

import account from "./account";
import nursery from "./nursery";
import plant from "./plant";
import offer from "./offer";

export const schemaTypes = [account, nursery, plant, offer];
