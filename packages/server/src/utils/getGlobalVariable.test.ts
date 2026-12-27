import { getGlobalVariable } from './getGlobalVariable'

const makeVariable = (name: string, value: string) =>
    ({
        id: 'var-id',
        name,
        value,
        type: 'static',
        workspaceId: '',
        createdDate: new Date(),
        updatedDate: new Date()
    } as any)

describe('getGlobalVariable overrideConfig vars', () => {
    it('applies an enabled variable override passed on the flow config', async () => {
        // Agentflow/chatflow resolution passes the flow config, which carries
        // the request overrideConfig (IFlowConfig.overrideConfig).
        const flowConfig = { overrideConfig: { vars: { clasificador: 'new_value' } } }
        const vars: any = await getGlobalVariable(flowConfig as any, [makeVariable('clasificador', 'old_value')], [
            { name: 'clasificador', enabled: true } as any
        ])
        expect(vars.clasificador).toBe('new_value')
    })

    it('does not apply a variable override that is not enabled', async () => {
        const flowConfig = { overrideConfig: { vars: { clasificador: 'new_value' } } }
        const vars: any = await getGlobalVariable(flowConfig as any, [makeVariable('clasificador', 'old_value')], [
            { name: 'clasificador', enabled: false } as any
        ])
        expect(vars.clasificador).toBe('old_value')
    })

    it('still applies vars when overrideConfig is passed directly', async () => {
        const vars: any = await getGlobalVariable({ vars: { clasificador: 'new_value' } } as any, [makeVariable('clasificador', 'old_value')], [
            { name: 'clasificador', enabled: true } as any
        ])
        expect(vars.clasificador).toBe('new_value')
    })
})
