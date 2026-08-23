# Manual testing checklist

## Test 1: actual weight > volumetric weight
- Create an order with actual weight greater than volumetric weight.
- Confirm chargeable weight equals actual weight.

## Test 2: volumetric weight > actual weight
- Create an order with a larger box volume than actual weight.
- Confirm chargeable weight equals volumetric weight.

## Test 3: B2B intra-zone prepaid
- Use pickup and drop pincodes from the same zone.
- Set order type to B2B and payment type to PREPAID.
- Check the base charge uses the intra-zone B2B rate with no COD surcharge.

## Test 4: B2C inter-zone COD
- Use different zones for pickup and drop.
- Set order type to B2C and payment type to COD.
- Confirm the B2C inter-zone rate is used and COD surcharge is included.

## Test 5: unavailable agent cannot be auto-assigned
- Manually set one agent to UNAVAILABLE.
- Try auto assignment for an order in that agent's zone.
- Confirm the app does not assign that agent.

## Test 6: failed delivery creates tracking history
- Update an order status to FAILED.
- Confirm a tracking event is created with the FAILED status.

## Test 7: rescheduling does not delete previous FAILED event
- Mark an order FAILED, then reschedule it.
- Verify the original FAILED tracking event remains present.

## Test 8: customer cannot access another customer's order
- Log in as one customer and request another customer's order ID.
- Confirm the API returns 403.

## Test 9: agent cannot perform admin operations
- Log in as an agent and call an admin-only endpoint.
- Confirm it returns 403.

## Test 10: admin override status
- Log in as admin and update an order status manually.
- Confirm the status change is saved and tracked.
