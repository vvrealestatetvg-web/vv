package com.vvrealestate.repository;

import com.vvrealestate.entity.BudgetOption;
import com.vvrealestate.entity.DomainEnums.TransactionType;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BudgetOptionRepository extends JpaRepository<BudgetOption, Long> {
    List<BudgetOption> findByActiveTrueOrderByTransactionTypeAscDisplayOrderAsc();
    List<BudgetOption> findByTransactionTypeAndActiveTrueOrderByDisplayOrderAsc(TransactionType transactionType);
    List<BudgetOption> findAllByOrderByTransactionTypeAscDisplayOrderAsc();
}
