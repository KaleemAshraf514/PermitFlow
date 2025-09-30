'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";

interface RowSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  headers: string[];
  data: any[];
  onGenerate: (selectedIndices: number[]) => void;
}

export function RowSelector({ isOpen, onClose, headers, data, onGenerate }: RowSelectorProps) {
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allIndices = new Set(data.map((_, index) => index));
      setSelectedRows(allIndices);
    } else {
      setSelectedRows(new Set());
    }
  };

  const handleSelectRow = (index: number, checked: boolean) => {
    const newSelectedRows = new Set(selectedRows);
    if (checked) {
      newSelectedRows.add(index);
    } else {
      newSelectedRows.delete(index);
    }
    setSelectedRows(newSelectedRows);
  };
  
  const handleGenerateClick = () => {
    onGenerate(Array.from(selectedRows));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl rounded-2xl">
        <DialogHeader>
          <DialogTitle>Select Rows to Generate Permits</DialogTitle>
          <DialogDescription>
            Choose the beneficiaries from your spreadsheet to generate permits for.
          </DialogDescription>
        </DialogHeader>
        <div className="max-h-[60vh] overflow-y-auto border rounded-2xl shadow-sm">
          <Table>
            <TableHeader className="sticky top-0 bg-secondary z-10 shadow-sm">
              <TableRow>
                <TableHead className="w-[50px]">
                  <Checkbox
                    onCheckedChange={handleSelectAll}
                    checked={selectedRows.size === data.length && data.length > 0}
                  />
                </TableHead>
                {headers.map((header) => (
                  <TableHead key={header}>{header}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((row, rowIndex) => (
                <TableRow key={rowIndex}>
                  <TableCell>
                    <Checkbox
                      onCheckedChange={(checked: boolean | 'indeterminate') => handleSelectRow(rowIndex, !!checked)}
                      checked={selectedRows.has(rowIndex)}
                    />
                  </TableCell>
                  {headers.map((header) => (
                    <TableCell key={header}>{row[header]}</TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleGenerateClick} disabled={selectedRows.size === 0}>
            Generate {selectedRows.size} Permit(s)
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}