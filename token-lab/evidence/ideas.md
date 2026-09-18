# Notes for your own reflection

The campaign asks for the participant's own reflection and specifically avoids AI-generated reflections. This file contains observations and questions to consider; it is not a reflection to submit.

Verified facts from this lab:

- A new xUDT balance of `1337` used the pre-deployed system script. This run did not deploy a new token contract binary.
- The issuer's Lock Script Hash plus zero extension flags identified the token type.
- Sending `317` units consumed a token cell and created recipient and change cells totaling `1337` units.
- The Type Script stayed identical while the recipient's Lock Script changed.
- The first setup attempts showed that CCC also needs AnyoneCanPay and DAO script references for its input selection and fee checks. Adding those local references let the same engine work in Node and the browser.

Prompts you can answer from your own experience:

- Which of the separate roles of capacity, token amount, Lock Script, and Type Script surprised you?
- How might a ledger use fungible credits while letting each holder choose their own lock policy?
- What did inspecting a spent mint cell and two live transfer outputs clarify for you?
- Which part would you change or explore next?
