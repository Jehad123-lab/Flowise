type ICommonObject = Record<string, any>
import { IVariable } from '../Interface'

export const getGlobalVariable = async (
    overrideConfig?: ICommonObject,
    availableVariables: IVariable[] = [],
    variableOverrides: ICommonObject[] = []
) => {
    // override variables defined in overrideConfig
    // Callers resolving $vars pass the flow config, which carries the request
    // overrideConfig; also accept overrideConfig passed directly.
    const varsOverride = overrideConfig?.vars ?? overrideConfig?.overrideConfig?.vars
    if (varsOverride && variableOverrides) {
        for (const propertyName of Object.getOwnPropertyNames(varsOverride)) {
            // Check if this variable is enabled for override
            const override = variableOverrides.find((v) => v.name === propertyName)
            if (!override?.enabled) {
                continue // Skip this variable if it's not enabled for override
            }

            const foundVar = availableVariables.find((v) => v.name === propertyName)
            if (foundVar) {
                // even if the variable was defined as runtime, we override it with static value
                foundVar.type = 'static'
                foundVar.value = varsOverride[propertyName]
            } else {
                // add it the variables, if not found locally in the db
                availableVariables.push({
                    name: propertyName,
                    type: 'static',
                    value: varsOverride[propertyName],
                    id: '',
                    updatedDate: new Date(),
                    createdDate: new Date(),
                    workspaceId: ''
                })
            }
        }
    }

    let vars = {}
    if (availableVariables.length) {
        for (const item of availableVariables) {
            let value = item.value

            // read from .env file
            if (item.type === 'runtime') {
                value = process.env[item.name] ?? ''
            }

            Object.defineProperty(vars, item.name, {
                enumerable: true,
                configurable: true,
                writable: true,
                value: value
            })
        }
    }
    return vars
}
