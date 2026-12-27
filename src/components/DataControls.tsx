import { Download, Trash2 } from 'lucide-react'
import { useTraining } from '@/stores/useTraining'
import { exportData } from '@/services/records'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from './ui/dialog'
import { Button } from './ui/button'
export function DataControls() {
  const { records, clear } = useTraining()
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" disabled={!records.length} onClick={() => exportData(records)}>
        <Download />
        导出全部
      </Button>
      <Dialog>
        <DialogTrigger asChild>
          <Button
            disabled={!records.length}
            variant="ghost"
            className="text-red-600 dark:text-red-400"
          >
            <Trash2 />
            清空记录
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>清空全部训练记录？</DialogTitle>
            <DialogDescription>
              将永久删除本设备上的 {records.length} 条训练记录，保留偏好设置。建议先导出备份。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">取消</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button variant="destructive" onClick={clear}>
                确认清空
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
