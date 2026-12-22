// Found while testing the shared rulebook: paying for one more action.
export const edits = [
 {
  name: 'extra action: a question opened by an answer stays open',
  find: `    v100ConfirmAcceptedRef.current = true;
    if (confirmationDialog.onConfirm) {
      confirmationDialog.onConfirm();
    }
    closeConfirmation();`,
  put: `    v100ConfirmAcceptedRef.current = true;
    // V11.1: closed first. The answer may open the next question (a risky challenge after one more action was paid for), which used to be closed with this one: the money was gone and nothing happened.
    const accept = confirmationDialog.onConfirm;
    closeConfirmation();
    if (accept) accept();`
 },
 {
  name: 'extra action: each question is remembered on its own',
  find: `      return kept === prev.intentTeaching ? prev : { ...prev, intentTeaching: kept };
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmationDialog.isOpen]);`,
  put: `      return kept === prev.intentTeaching ? prev : { ...prev, intentTeaching: kept };
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmationDialog.isOpen, confirmationDialog.onConfirm]); // V11.1: a second question may follow the first without the box closing in between`
 },
 {
  name: 'extra action: a trip is paid from what is left',
  find: `    if (!apValidation.allowed) {
      requestActionOverrideForAction('travel', apValidation, commitAuthorizedTravel);`,
  put: `    if (!apValidation.allowed) {
      const v111Short = isV111Match(gameState) ? v99OverrideCashShortfall(Number(player.money) || 0, apValidation, cost, 'the trip') : null; // V11.1: the trip was checked against the cash from before the extra action was paid
      if (v111Short) { addNotification(v111Short, 'warning', true); return; }
      requestActionOverrideForAction('travel', apValidation, commitAuthorizedTravel);`
 },
 {
  name: 'extra action: a stake is paid from what is left',
  find: `    if (challengeApCost > 0 && !apValidation.allowed) {
      requestActionOverrideForAction('challenges', apValidation, () => {`,
  put: `    if (challengeApCost > 0 && !apValidation.allowed) {
      const v111Short = isV111Match(gameState) ? v99OverrideCashShortfall(Number(player.money) || 0, apValidation, Number(wager) + (approachPlan ? approachPlan.upfrontCost : 0), 'the stake on this challenge') : null; // V11.1: as for a trip
      if (v111Short) { addNotification(v111Short, 'warning', true); return; }
      requestActionOverrideForAction('challenges', apValidation, () => {`
 },
 {
  name: "extra action: What's New",
  find: '  // <<V111-CHANGELOG>>',
  put: `  'Paying for one more action checks first that the trip or the stake can be paid as well, and a risky challenge still asks its question afterwards.',
  // <<V111-CHANGELOG>>`
 }
];
