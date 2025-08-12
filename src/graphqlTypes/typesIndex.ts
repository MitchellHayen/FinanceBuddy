import { typeDefs as mutationTypeDefs } from './mutationTypes'
import { typeDefs as queryTypeDefs } from './queryTypes'
import { typeDefs as enumTypeDefs } from './enumTypes'
import { typeDefs as typeTypeDefs } from './typeTypes'
import { typeDefs as inputTypeDefs } from './inputTypes'
import { typeDefs as scalars } from './scalars'

export const typeDefs = [
    inputTypeDefs,
    queryTypeDefs,
    mutationTypeDefs,
    enumTypeDefs,
    typeTypeDefs,
    scalars
];