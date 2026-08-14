namespace Financeiro.Domain.Enums;

public enum TransactionType
{
    Income = 1,
    Expense = 2,
}

public enum AccountType
{
    Checking = 1,
    Savings = 2,
    Cash = 3,
    Investment = 4,
}

/// <summary>
/// Planned events feed the financial projection engine.
/// Executed events are recorded facts that never change.
/// </summary>
public enum TransactionStatus
{
    Planned = 1,
    Executed = 2,
}

public enum TransactionOrigin
{
    Manual = 1,
    InstallmentPart = 2,
    Recurrence = 3,
    Transfer = 4,
    Simulation = 5,
    Adjustment = 6,
}

public enum RecurrenceFrequency
{
    Monthly = 1,
    Weekly = 2,
    Biweekly = 3,
    Yearly = 4,
    Custom = 5,
}

public enum RecurrenceIntervalUnit
{
    Days = 1,
    Weeks = 2,
    Months = 3,
    Years = 4,
}

public enum InstallmentStatus
{
    Pending = 1,
    Paid = 2,
    Cancelled = 3,
}

public enum InstallmentPlanStatus
{
    Active = 1,
    Completed = 2,
    Cancelled = 3,
}

public enum GoalStatus
{
    InProgress = 1,
    Achieved = 2,
    Missed = 3,
}
