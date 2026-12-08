// eslint-disable-next-line mocha/no-exports -- Treat this no-import spec as an ES module.
export {}

const customFlag = 'cypressTestChainFlag'

chai.use(({ Assertion }, utils) => {
  const checkFlag = (assertion: Chai.AssertionStatic, expected: string) => {
    const actual = utils.flag(assertion, customFlag)

    assertion.assert(
      actual === expected,
      'expected custom flag #{act} to equal #{exp}',
      'expected custom flag #{act} not to equal #{exp}',
      expected,
      actual,
    )
  }

  Assertion.addMethod('setCypressTestFlag', function (value: string) {
    utils.flag(this, customFlag, value)
  })

  Assertion.addMethod('haveCypressTestFlag', function (expected: string) {
    checkFlag(this, expected)
  })

  Assertion.addMethod('setAndCheckCypressTestFlag', function (value: string, expected: string = value) {
    utils.flag(this, customFlag, value)
    checkFlag(this, expected)
  })
})

describe('custom Chai flags in string assertions', () => {
  // https://github.com/cypress-io/cypress/issues/25615
  it('carries a custom Chai flag to a later string assertion', () => {
    cy.visit('/fixtures/jquery.html')

    cy.get('body')
    .should('setCypressTestFlag', 'first')
    .and('haveCypressTestFlag', 'first')
  })

  // https://github.com/cypress-io/cypress/issues/25615
  it('uses the most recent custom flag written in the chain', () => {
    cy.wrap('subject')
    .should('be.a', 'string')
    .and('setAndCheckCypressTestFlag', 'first')
    .and('setAndCheckCypressTestFlag', 'second')
    .and('haveCypressTestFlag', 'second')
  })

  it('uses flags set inside first and later assertion checks', () => {
    cy.wrap('subject')
    .should('setAndCheckCypressTestFlag', 'first')
    .and('setAndCheckCypressTestFlag', 'later')
  })

  it('reports the failure from a first assertion custom flag', (done) => {
    cy.on('fail', (error) => {
      expect(error.message).to.include('expected custom flag \'first\' to equal \'different\'')
      done()
    })

    cy.wrap('subject', { timeout: 100 })
    .should('setAndCheckCypressTestFlag', 'first', 'different')
  })

  it('reports the later custom flag failure after a built-in assertion', (done) => {
    cy.on('fail', (error) => {
      expect(error.message).to.include('expected custom flag \'later\' to equal \'different\'')
      done()
    })

    cy.wrap('subject', { timeout: 100 })
    .should('be.a', 'string')
    .and('setAndCheckCypressTestFlag', 'later', 'different')
  })
})
